import path from 'node:path';

import express from 'express';
import type { Express } from 'express';
import helmet from 'helmet';

import { apiError } from '@melua/shared/errors';

import { createHealthRouter } from './features/health';
import type { MongoConnection } from './infra/mongo';
import type { ObjectStorage } from './infra/storage';

export interface AppDependencies {
  mongo: MongoConnection;
  storage: ObjectStorage;
  /** Root of the built web bundle. Defaults to the directory `yarn build` copies it into. */
  staticRoot?: string;
}

const DEFAULT_STATIC_ROOT = path.join(__dirname, '..', 'public');

/**
 * Assembles the Express app from injected dependencies so tests can substitute fakes
 * without touching a real database. The app holds no request-scoped state between
 * requests, which is what makes the process safe to scale horizontally on Cloud Run.
 */
export function createApp(dependencies: AppDependencies): Express {
  const app = express();
  const staticRoot = dependencies.staticRoot ?? DEFAULT_STATIC_ROOT;

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(createHealthRouter(dependencies));
  app.use(express.static(staticRoot));

  // One origin serves the app and the API, so an unmatched request is ambiguous: a client
  // route deep-link must receive the shell, while an /api path must stay machine-readable.
  app.use((request, response) => {
    const wantsShell = !request.path.startsWith('/api') && (request.method === 'GET' || request.method === 'HEAD');
    if (wantsShell) {
      response.sendFile(path.join(staticRoot, 'index.html'), (error) => {
        if (error) {
          response.status(404).json(apiError('not_found', 'the web bundle is not available'));
        }
      });
      return;
    }

    response.status(404).json(apiError('not_found', 'no route matches the requested path'));
  });

  return app;
}
