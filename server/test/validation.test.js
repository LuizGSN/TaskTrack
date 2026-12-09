import assert from 'node:assert/strict';
import test from 'node:test';
import { parseId, validateTaskFilters, validateTaskPayload } from '../src/validation.js';

test('valid task payloads are normalized and receive defaults', () => {
  const result = validateTaskPayload({
    title: '  Revisar portfólio  ',
    description: '  Ajustar a página inicial  '
  });

  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.data, {
    title: 'Revisar portfólio',
    description: 'Ajustar a página inicial',
    status: 'pending',
    priority: 'normal'
  });
});

test('task payload validation rejects blank titles and unknown fields', () => {
  const result = validateTaskPayload({ title: '   ', extra: true });

  assert.equal(result.errors.length, 2);
  assert.ok(result.errors.some((error) => /título é obrigatório/i.test(error)));
  assert.ok(result.errors.some((error) => /campos não permitidos/i.test(error)));
});

test('filter validation accepts supported values and rejects invalid status', () => {
  const valid = validateTaskFilters({
    status: 'pending',
    priority: 'urgent',
    search: '  reunião  ',
    sort: 'title',
    order: 'ASC'
  });

  assert.deepEqual(valid.errors, []);
  assert.deepEqual(valid.filters, {
    status: 'pending',
    priority: 'urgent',
    search: 'reunião',
    sort: 'title',
    order: 'asc'
  });
  assert.equal(validateTaskFilters({ status: 'all' }).errors.length, 1);
});

test('route IDs must be positive integers', () => {
  assert.equal(parseId('17'), 17);
  assert.equal(parseId('0'), null);
  assert.equal(parseId('-1'), null);
  assert.equal(parseId('1.5'), null);
});
