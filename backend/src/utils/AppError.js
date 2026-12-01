/** Erro de domínio com status HTTP; o errorHandler transforma em resposta JSON. */
export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(400, message, details);
  }

  static unauthorized(message = 'Não autenticado') {
    return new AppError(401, message);
  }

  static notFound(message = 'Recurso não encontrado') {
    return new AppError(404, message);
  }

  static conflict(message) {
    return new AppError(409, message);
  }
}
