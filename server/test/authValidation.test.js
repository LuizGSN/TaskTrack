import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCredentials } from '../src/authValidation.js';

test('credentials normalize email and accept a sufficiently long password', () => {
  const result = validateCredentials({
    email: '  LUIZ@example.com ',
    password: 'correct horse battery'
  });

  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.data, {
    email: 'luiz@example.com',
    password: 'correct horse battery'
  });
});

test('credentials reject invalid email and short passwords', () => {
  const result = validateCredentials({ email: 'invalid', password: 'short' });

  assert.equal(result.errors.length, 2);
  assert.ok(result.errors.some((error) => /e-mail válido/i.test(error)));
  assert.ok(result.errors.some((error) => /12 caracteres/i.test(error)));
});

test('credentials reject passwords exceeding bcrypt byte limits', () => {
  const result = validateCredentials({
    email: 'user@example.com',
    password: 'á'.repeat(37)
  });

  assert.ok(result.errors.some((error) => /tamanho máximo/i.test(error)));
});
