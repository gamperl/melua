#!/usr/bin/env node
import 'dotenv/config';

import { createApp } from './app';
import { ConfigError, loadConfig } from './config';
import { createMongoConnection } from './infra/mongo';
import { selectObjectStorage } from './infra/storage';
import { logger } from './logger';

/** Seconds Cloud Run allows for draining before it sends SIGKILL. */
const DRAIN_TIMEOUT_MS = 9000;

function start(): void {
  const config = (() => {
    try {
      return loadConfig(process.env);
    } catch (error) {
      if (error instanceof ConfigError) {
        logger.error(error.message);
        process.exit(1);
      }
      throw error;
    }
  })();

  const mongo = createMongoConnection({ uri: config.mongo.uri, database: config.mongo.database });
  const storage = selectObjectStorage(config.storage);
  const app = createApp({ mongo, storage });

  // Connect before listening so readiness never reports ready on an unconnected process.
  mongo
    .connect()
    .then(() => {
      logger.info('MongoDB connected');
      const server = app.listen(config.port, () => {
        logger.info(`API listening on port ${config.port}`);
      });

      process.on('SIGTERM', () => {
        logger.info('SIGTERM received, draining');
        server.close(async () => {
          await mongo.disconnect();
          logger.info('drain complete');
          process.exit(0);
        });
        setTimeout(() => {
          logger.error('drain timed out, forcing exit');
          process.exit(1);
        }, DRAIN_TIMEOUT_MS).unref();
      });
    })
    .catch((error: unknown) => {
      logger.error(`failed to connect to MongoDB: ${error instanceof Error ? error.message : 'unknown error'}`);
      process.exit(1);
    });
}

start();
