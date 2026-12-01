import rateLimit from 'express-rate-limit';

const base = { standardHeaders: 'draft-8', legacyHeaders: false };

/** Protege o login contra tentativa de senha por força bruta. */
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Muitas tentativas de login. Tente novamente em alguns minutos.' },
});

/** Limita envios públicos (RSVP, recados, avisos de Pix) para evitar spam. */
export const publicWriteLimiter = rateLimit({
  ...base,
  windowMs: 10 * 60 * 1000,
  limit: 30,
  message: { error: 'Muitas requisições. Tente novamente em alguns minutos.' },
});
