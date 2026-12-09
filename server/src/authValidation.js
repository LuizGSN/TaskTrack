const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;
const MIN_PASSWORD_LENGTH = 12;

export function validateCredentials(payload) {
  const errors = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { data: {}, errors: ['O corpo da requisição deve ser um objeto JSON válido.'] };
  }

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.push('Informe um e-mail válido.');
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push('A senha deve ter pelo menos 12 caracteres.');
  } else if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    errors.push('A senha excede o tamanho máximo permitido.');
  }

  return {
    data: { email, password },
    errors
  };
}
