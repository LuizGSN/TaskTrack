import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import {
  createSessionToken,
  requireAuth,
  SESSION_COOKIE,
  sessionCookieOptions
} from './auth.js';
import { validateCredentials } from './authValidation.js';
import { createUser, findUserByEmail, findUserById } from './usersRepository.js';

const router = Router();
const passwordRounds = 12;
const dummyPasswordHash = await bcrypt.hash(randomBytes(32).toString('hex'), passwordRounds);

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { errors: ['Muitas tentativas. Aguarde antes de tentar novamente.'] }
});

function startSession(response, user) {
  response.cookie(SESSION_COOKIE, createSessionToken(user.id), sessionCookieOptions());
  return response.json({ user });
}

router.post('/register', authRateLimit, async (request, response, next) => {
  const { data, errors } = validateCredentials(request.body);

  if (errors.length > 0) {
    return response.status(400).json({ errors });
  }

  try {
    const passwordHash = await bcrypt.hash(data.password, passwordRounds);
    const user = await createUser(data.email, passwordHash);
    return startSession(response.status(201), user);
  } catch (error) {
    if (error.code === '23505') {
      return response.status(409).json({ errors: ['Já existe uma conta com este e-mail.'] });
    }

    return next(error);
  }
});

router.post('/login', authRateLimit, async (request, response, next) => {
  const { data, errors } = validateCredentials(request.body);

  if (errors.length > 0) {
    return response.status(400).json({ errors });
  }

  try {
    const user = await findUserByEmail(data.email);
    const passwordHash = user?.passwordHash ?? dummyPasswordHash;
    const passwordMatches = await bcrypt.compare(data.password, passwordHash);

    if (!user || !passwordMatches) {
      return response.status(401).json({ errors: ['E-mail ou senha inválidos.'] });
    }

    return startSession(response, { id: user.id, email: user.email });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (request, response, next) => {
  try {
    const user = await findUserById(request.user.id);

    if (!user) {
      response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
      return response.status(401).json({ errors: ['Sessão inválida ou expirada.'] });
    }

    return response.json({ user });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', (_request, response) => {
  response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  return response.status(204).send();
});

export default router;
