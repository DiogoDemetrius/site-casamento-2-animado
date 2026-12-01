import { isProduction } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(AppError.notFound(`Rota não encontrada: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ error: error.message, details: error.details });
  }

  // JSON malformado no corpo da requisição.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Corpo da requisição muito grande' });
  }
  // Violação de unicidade no PostgreSQL.
  if (error.code === '23505') {
    return res.status(409).json({ error: 'Registro duplicado' });
  }

  console.error(`[erro] ${req.method} ${req.originalUrl}`, error);
  return res.status(500).json({
    error: 'Erro interno do servidor',
    ...(isProduction ? {} : { details: error.message }),
  });
}
