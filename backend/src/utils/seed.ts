/**
 * CLI entry: seeds demo data then exits.
 * Run with: `pnpm seed`
 *
 * Note: when USE_MEMORY_DB=true the in-memory database only lives for
 * this process, so prefer `pnpm dev:memory` (the server auto-seeds an
 * empty in-memory DB on boot).
 */
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { seedDatabase } from './seedData.js';
import { logger } from './logger.js';

async function run(): Promise<void> {
  await connectDatabase();
  if (env.USE_MEMORY_DB) {
    logger.warn('USE_MEMORY_DB=true — seeded data will not persist past this process.');
  }
  await seedDatabase();
  await mongoose.connection.close();
  process.exit(0);
}

run().catch((err) => {
  logger.error(`Seed failed: ${String(err)}`);
  process.exit(1);
});
