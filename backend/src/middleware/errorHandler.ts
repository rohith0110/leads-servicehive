import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { ApiErrorBody } from '../types/index.js';

/** Catch-all for unknown routes. */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized error handler — the single place that turns any thrown
 * error into a consistent JSON envelope with the right status code.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors: Record<string, string[]> | null = null;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, [v.message]]),
    );
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid value for "${err.path}"`;
  } else if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    statusCode = 409;
    const dupKey = Object.keys((err as { keyValue?: Record<string, unknown> }).keyValue ?? {})[0];
    message = dupKey ? `A record with this ${dupKey} already exists` : 'Duplicate key error';
  } else if (err instanceof Error) {
    message = err.message;
  }

  if (statusCode >= 500) {
    logger.error(`${message} ${err instanceof Error ? `\n${err.stack}` : ''}`);
  }

  const body: ApiErrorBody = {
    success: false,
    message,
    errors,
  };

  if (env.NODE_ENV === 'development' && err instanceof Error && statusCode >= 500) {
    (body as ApiErrorBody & { stack?: string }).stack = err.stack;
  }

  res.status(statusCode).json(body);
}
