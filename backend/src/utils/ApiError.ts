/**
 * Operational error carrying an HTTP status code and optional
 * field-level validation errors. Thrown anywhere, formatted once
 * by the centralized error handler.
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: Record<string, string[]> | null;
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    errors: Record<string, string[]> | null = null,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Object.setPrototypeOf(this, ApiError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Bad request', errors: Record<string, string[]> | null = null): ApiError {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Unauthorized'): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Forbidden'): ApiError {
    return new ApiError(403, message);
  }

  static notFound(message = 'Resource not found'): ApiError {
    return new ApiError(404, message);
  }

  static conflict(message = 'Resource already exists'): ApiError {
    return new ApiError(409, message);
  }

  static internal(message = 'Internal server error'): ApiError {
    return new ApiError(500, message);
  }
}
