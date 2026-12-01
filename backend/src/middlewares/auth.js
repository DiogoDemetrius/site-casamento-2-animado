import { verifyToken } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

/** Exige "Authorization: Bearer <token>" válido e coloca o id do usuário em req.user. */
export function requireAuth(req, _res, next) {
  const header = req.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(AppError.unauthorized('Token de acesso ausente'));

  try {
    const payload = verifyToken(token);
    req.user = { id: Number(payload.sub), email: payload.email };
    return next();
  } catch {
    return next(AppError.unauthorized('Sessão expirada ou token inválido'));
  }
}
