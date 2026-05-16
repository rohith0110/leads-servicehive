import type { Response } from 'express';
import type { ApiSuccess } from '../types/index.js';

/** Sends a consistently-shaped success response. */
export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
): Response<ApiSuccess<T>> {
  return res.status(statusCode).json({ success: true, message, data });
}
