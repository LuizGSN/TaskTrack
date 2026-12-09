import jwt from 'jsonwebtoken';

export const SESSION_COOKIE = 'tasktrack_session';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET deve conter pelo menos 32 bytes aleatórios.');
  }

  return secret;
}

export function createSessionToken(userId) {
  return jwt.sign(
    {},
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn: '7d',
      issuer: 'tasktrack',
      subject: String(userId)
    }
  );
}

export function getSessionUserId(token) {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: 'tasktrack'
  });
  const userId = Number(payload.sub);

  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw new jwt.JsonWebTokenError('Identificador de usuário inválido.');
  }

  return userId;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api',
    maxAge: SESSION_DURATION_MS
  };
}

export function requireAuth(request, response, next) {
  const token = request.cookies?.[SESSION_COOKIE];

  if (!token) {
    return response.status(401).json({ errors: ['Faça login para continuar.'] });
  }

  try {
    request.user = { id: getSessionUserId(token) };
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return response.status(401).json({ errors: ['Sessão inválida ou expirada.'] });
    }

    return next(error);
  }
}
