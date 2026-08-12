import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, before, describe, it } from 'node:test';

import { MongoMemoryServer } from 'mongodb-memory-server';

import type { HealthResponse, ReadyResponse } from '@melua/shared/health';

import { createApp } from '../src/app';
import { createMongoConnection } from '../src/infra/mongo';
import type { ObjectStorage } from '../src/infra/storage';

function fakeStorage(usable: boolean): ObjectStorage {
  return {
    driver: 'filesystem',
    isUsable: async () => usable,
  };
}

async function start(app: ReturnType<typeof createApp>): Promise<{ server: Server; baseUrl: string }> {
  const server = app.listen(0);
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

async function stop(server: Server): Promise<void> {
  await new Promise<void>((resolve) => server.close(() => resolve()));
}

describe('liveness and readiness', () => {
  let mongod: MongoMemoryServer;
  let connection: ReturnType<typeof createMongoConnection>;
  let baseUrl: string;
  let server: Server;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    connection = createMongoConnection({ uri: mongod.getUri(), database: 'melua' });
    await connection.connect();
    ({ server, baseUrl } = await start(createApp({ mongo: connection, storage: fakeStorage(true) })));
  });

  after(async () => {
    await stop(server);
    await connection.disconnect();
    await mongod.stop();
  });

  // BT-0001-02 / AC-0001-02
  it('reports liveness as soon as the process is listening', async () => {
    const response = await fetch(`${baseUrl}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()) as HealthResponse, { status: 'ok' });
  });

  // BT-0001-02 / AC-0001-02
  it('reports ready when MongoDB and storage are usable', async () => {
    const response = await fetch(`${baseUrl}/ready`);

    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()) as ReadyResponse, {
      status: 'ready',
      checks: { mongo: true, storage: true },
    });
  });
});

describe('readiness while a dependency is unreachable', () => {
  // BT-0001-05 / EDGE-0001-02
  it('reports 503 naming the failing dependency while liveness stays 200', async () => {
    const unreachable = createMongoConnection({
      uri: 'mongodb://127.0.0.1:1/melua',
      database: 'melua',
      serverSelectionTimeoutMS: 50,
    });
    const { server, baseUrl } = await start(createApp({ mongo: unreachable, storage: fakeStorage(true) }));

    try {
      const health = await fetch(`${baseUrl}/health`);
      assert.equal(health.status, 200);

      const ready = await fetch(`${baseUrl}/ready`);
      assert.equal(ready.status, 503);
      assert.deepEqual((await ready.json()) as ReadyResponse, {
        status: 'unready',
        checks: { mongo: false, storage: true },
      });
    } finally {
      await stop(server);
    }
  });

  // BT-0001-05 / EDGE-0001-02
  it('reports 503 when storage is unusable but MongoDB is live', async () => {
    const mongod = await MongoMemoryServer.create();
    const connection = createMongoConnection({ uri: mongod.getUri(), database: 'melua' });
    await connection.connect();
    const { server, baseUrl } = await start(createApp({ mongo: connection, storage: fakeStorage(false) }));

    try {
      assert.equal((await fetch(`${baseUrl}/health`)).status, 200);

      const ready = await fetch(`${baseUrl}/ready`);
      assert.equal(ready.status, 503);
      assert.deepEqual((await ready.json()) as ReadyResponse, {
        status: 'unready',
        checks: { mongo: true, storage: false },
      });
    } finally {
      await stop(server);
      await connection.disconnect();
      await mongod.stop();
    }
  });
});
