/* eslint-disable no-console */

/**
 * Tiny dependency-free structured logger.
 * Kept minimal on purpose — swap for pino/winston if needs grow.
 */
function timestamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info: (msg: string): void => console.log(`[${timestamp()}] [INFO]  ${msg}`),
  warn: (msg: string): void => console.warn(`[${timestamp()}] [WARN]  ${msg}`),
  error: (msg: string): void => console.error(`[${timestamp()}] [ERROR] ${msg}`),
};
