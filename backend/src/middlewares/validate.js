import { AppError } from '../utils/AppError.js';

/**
 * Valida body/params/query com schemas Zod.
 * Os dados limpos ficam em req.validated (no Express 5, req.query é somente leitura).
 */
export function validate(schemas) {
  return (req, _res, next) => {
    req.validated = {};
    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part] ?? {});
      if (!result.success) {
        const details = result.error.issues.map((issue) => ({
          field: issue.path.join('.') || part,
          message: issue.message,
        }));
        return next(AppError.badRequest('Dados inválidos', details));
      }
      req.validated[part] = result.data;
    }
    return next();
  };
}
