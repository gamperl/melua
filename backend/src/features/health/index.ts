import { Router } from 'express';

import { HEALTH_PATH, READY_PATH, isReady } from '@melua/shared/health';
import type { HealthResponse, ReadinessDependency, ReadyResponse } from '@melua/shared/health';

import type { MongoConnection } from '../../infra/mongo';
import type { ObjectStorage } from '../../infra/storage';

export interface HealthDependencies {
  mongo: MongoConnection;
  storage: ObjectStorage;
}

/**
 * Liveness answers "is this process up"; readiness answers "can it serve traffic".
 * Cloud Run restarts on liveness failure, so /health must not depend on MongoDB.
 */
export function createHealthRouter({ mongo, storage }: HealthDependencies): Router {
  const router = Router();

  router.get(HEALTH_PATH, (_request, response) => {
    const body: HealthResponse = { status: 'ok' };
    response.status(200).json(body);
  });

  router.get(READY_PATH, async (_request, response) => {
    const [mongoUsable, storageUsable] = await Promise.all([mongo.isUsable(), storage.isUsable()]);
    const checks: Record<ReadinessDependency, boolean> = { mongo: mongoUsable, storage: storageUsable };
    const ready = isReady(checks);
    const body: ReadyResponse = { status: ready ? 'ready' : 'unready', checks };

    response.status(ready ? 200 : 503).json(body);
  });

  return router;
}
