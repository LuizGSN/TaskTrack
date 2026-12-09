import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/app.js';

test('private task reads and writes require an authenticated session', async (context) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const address = server.address();

  for (const [path, options] of [
    ['/tasks', {}],
    ['/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }]
  ]) {
    const response = await fetch(`http://127.0.0.1:${address.port}${path}`, options);
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.match(body.errors[0], /login/i);
  }
});

test('account registration validates credentials before accessing the database', async (context) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'bad-email', password: 'short' })
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.errors.length, 2);
});
