import assert from 'node:assert/strict';
import test from 'node:test';
import { pool } from '../src/db.js';
import {
  deleteTask,
  findTaskById,
  listDemoTasks,
  listTasks,
  updateTask
} from '../src/tasksRepository.js';

test('task queries scope every private read and mutation to the authenticated user', async () => {
  const originalQuery = pool.query;
  const calls = [];
  pool.query = async (query, values = []) => {
    calls.push({ query, values });
    return { rows: [], rowCount: 1 };
  };

  try {
    await listTasks(21, { status: 'pending' });
    await findTaskById(9, 21);
    await updateTask(9, 21, { status: 'completed' });
    await deleteTask(9, 21);

    assert.match(calls[0].query, /WHERE user_id = \$1 AND status = \$2/);
    assert.deepEqual(calls[0].values, [21, 'pending']);
    for (const call of calls.slice(1)) {
      assert.match(call.query, /WHERE id = \$1 AND user_id = \$2/);
      assert.equal(call.values[1], 21);
    }
  } finally {
    pool.query = originalQuery;
  }
});

test('the public demo only queries tasks without an owner', async () => {
  const originalQuery = pool.query;
  let capturedQuery = '';
  pool.query = async (query) => {
    capturedQuery = query;
    return { rows: [] };
  };

  try {
    await listDemoTasks();
    assert.match(capturedQuery, /WHERE user_id IS NULL/);
  } finally {
    pool.query = originalQuery;
  }
});
