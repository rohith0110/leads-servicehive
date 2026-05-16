import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

/**
 * Validate and strongly-type all environment variables at startup.
 * The app refuses to boot with an invalid configuration instead of
 * failing unpredictably at runtime.
 */
const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  MONGODB_URI: z.string().min(1).default('mongodb://localhost:27017/gigflow'),
  USE_MEMORY_DB: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@gigflow.dev'),
  SEED_ADMIN_PASSWORD: z.string().min(6).default('Admin@123'),
  SEED_SALES_EMAIL: z.string().email().default('sales@gigflow.dev'),
  SEED_SALES_PASSWORD: z.string().min(6).default('Sales@123'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error(
    '❌ Invalid environment variables:\n',
    JSON.stringify(parsed.error.flatten().fieldErrors, null, 2),
  );
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
