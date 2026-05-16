import type { NextFunction, Request, Response } from 'express';
import { ZodError, type AnyZodObject } from 'zod';
import { ApiError } from '../utils/ApiError.js';

/**
 * Request validation middleware.
 * Validates and *replaces* req.body/query/params with the parsed,
 * coerced & trimmed values so controllers receive clean typed data.
 */
export const validate =
  (schema: AnyZodObject) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      }) as { body?: unknown; query?: unknown; params?: unknown };

      if (parsed.body !== undefined) req.body = parsed.body;
      if (parsed.query !== undefined) {
        Object.assign(req.query as Record<string, unknown>, parsed.query);
      }
      if (parsed.params !== undefined) {
        Object.assign(req.params as Record<string, unknown>, parsed.params);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of err.errors) {
          // Drop the leading group ("body"/"query"/"params") from the path.
          const key = issue.path.slice(1).join('.') || issue.path.join('.');
          (fieldErrors[key] ??= []).push(issue.message);
        }
        next(ApiError.badRequest('Validation failed', fieldErrors));
        return;
      }
      next(err);
    }
  };
