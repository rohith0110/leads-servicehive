import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedIfEmpty } from './utils/seedData.js';
import { logger } from './utils/logger.js';

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();

    // In-memory DB starts blank every boot — seed it so the demo works
    // end-to-end without an external MongoDB.
    if (env.USE_MEMORY_DB) {
      await seedIfEmpty();
    }

    const app = createApp();
    app.listen(env.PORT, () => {
      logger.info(`Server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (err) {
    logger.error(`Failed to start server: ${String(err)}`);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled rejection: ${String(reason)}`);
});

void bootstrap();
