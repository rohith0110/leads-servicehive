import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

/**
 * Connects to MongoDB.
 *
 * - In normal operation it uses `MONGODB_URI`.
 * - When `USE_MEMORY_DB=true` it boots an ephemeral in-memory MongoDB
 *   (via mongodb-memory-server). This keeps the project runnable on
 *   machines without a local Mongo/Docker install for demos & reviews.
 */
export async function connectDatabase(): Promise<void> {
  let uri = env.MONGODB_URI;

  if (env.USE_MEMORY_DB) {
    // Imported lazily so the package is only required in dev/demo mode.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri();
    logger.info('Started in-memory MongoDB instance');

    const shutdown = async (): Promise<void> => {
      await mongoose.connection.close();
      await mem.stop();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
  });

  logger.info('MongoDB connected');

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${String(err)}`);
  });
}
