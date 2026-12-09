import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createSessionToken,
  getSessionUserId,
  requireAuth,
  SESSION_COOKIE,
  sessionCookieOptions
} from '../src/auth.js';

const originalSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

test('signed sessions identify only their user and use secure cookie settings', () => {
  const token = createSessionToken(42);

  assert.equal(getSessionUserId(token), 42);
  assert.deepEqual(sessionCookieOptions(), {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/api',
    maxAge: 604800000
  });
});

test('authentication middleware exposes the user ID from a valid session', () => {
  const request = { cookies: { [SESSION_COOKIE]: createSessionToken(17) } };
  let nextCalled = false;

  requireAuth(request, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(request.user, { id: 17 });
});

test('authentication middleware rejects missing and invalid session cookies', () => {
  for (const cookies of [{}, { [SESSION_COOKIE]: 'invalid-token' }]) {
    let statusCode;
    let body;
    let nextCalled = false;
    const response = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(value) {
        body = value;
        return this;
      }
    };

    requireAuth({ cookies }, response, () => {
      nextCalled = true;
    });

    assert.equal(statusCode, 401);
    assert.equal(nextCalled, false);
    assert.ok(body.errors[0]);
  }

});

test.after(() => {
  if (originalSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalSecret;
  }
});
