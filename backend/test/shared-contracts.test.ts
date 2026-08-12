import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import type { Server } from 'node:http';
import path from 'node:path';
import { describe, it } from 'node:test';

import { apiError } from '@melua/shared/errors';
import type { ApiErrorResponse } from '@melua/shared/errors';
import { HEALTH_PATH, READY_PATH, isReady } from '@melua/shared/health';
import type { HealthResponse, ReadinessDependency, ReadyResponse } from '@melua/shared/health';

import { createApp } from '../src/app';
import type { MongoConnection } from '../src/infra/mongo';
import type { ObjectStorage } from '../src/infra/storage';

const REPOSITORY_ROOT = path.join(__dirname, '..', '..');

/** Shapes that shared owns; a second declaration of any of them is a rival definition. */
const SHARED_SHAPES = ['HealthResponse', 'ReadyResponse', 'ApiErrorResponse'];

function usableMongo(): MongoConnection {
  return {
    connect: async () => undefined,
    disconnect: async () => undefined,
    isUsable: async () => true,
  };
}

function usableStorage(): ObjectStorage {
  return { driver: 'filesystem', isUsable: async () => true };
}

async function start(): Promise<{ server: Server; baseUrl: string }> {
  const server = createApp({ mongo: usableMongo(), storage: usableStorage() }).listen(0);
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('expected a TCP address');
  }
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

function sourceFiles(workspace: string): string[] {
  const root = path.join(REPOSITORY_ROOT, workspace, 'src');
  const collect = (directory: string): string[] =>
    readdirSync(directory).flatMap((entry) => {
      const full = path.join(directory, entry);
      if (statSync(full).isDirectory()) return collect(full);
      return /\.tsx?$/.test(entry) ? [full] : [];
    });
  return collect(root);
}

describe('shared transport contracts', () => {
  // BT-0001-15 / AC-0001-09
  it('serves health, readiness, and error payloads that satisfy the shared contracts', async () => {
    const { server, baseUrl } = await start();

    try {
      const health = (await (await fetch(`${baseUrl}${HEALTH_PATH}`)).json()) as HealthResponse;
      assert.deepEqual(health, { status: 'ok' });

      const ready = (await (await fetch(`${baseUrl}${READY_PATH}`)).json()) as ReadyResponse;
      const checks: Record<ReadinessDependency, boolean> = ready.checks;
      assert.equal(ready.status, isReady(checks) ? 'ready' : 'unready');

      const notFound = await fetch(`${baseUrl}/api/does-not-exist`);
      assert.equal(notFound.status, 404);
      const error = (await notFound.json()) as ApiErrorResponse;
      assert.deepEqual(Object.keys(error), Object.keys(apiError('not_found', error.error.message)));
      assert.equal(error.error.code, 'not_found');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  // BT-0001-15 / AC-0001-09
  it('holds no rival declaration of a shared shape in either runtime workspace', () => {
    const rivals = ['application', 'backend'].flatMap((workspace) =>
      sourceFiles(workspace).flatMap((file) => {
        const source = readFileSync(file, 'utf8');
        return SHARED_SHAPES.filter((shape) => new RegExp(`\\b(interface|type)\\s+${shape}\\b`).test(source)).map(
          (shape) => `${path.relative(REPOSITORY_ROOT, file)} declares ${shape}`,
        );
      }),
    );

    assert.deepEqual(rivals, []);
  });
});
