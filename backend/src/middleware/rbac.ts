import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError.js';
import type { UserRole } from '../types/index.js';

/**
 * Role-Based Access Control guard.
 * Use after `authenticate` to restrict a route to specific roles.
 *
 * Example: router.delete('/:id', authenticate, authorize('admin'), handler)
 */
export const authorize =
  (...allowed: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }
    if (!allowed.includes(req.user.role)) {
      throw ApiError.forbidden('You do not have permission to perform this action');
    }
    next();
  };
