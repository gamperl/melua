import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';

import { loadConfig } from '../src/config';
import { selectObjectStorage } from '../src/infra/storage';

const baseEnv = {
  NODE_ENV: 'local',
  PORT: '3002',
  MONGODB_URI: 'mongodb://localhost:27017',
  MONGODB_DB: 'melua',
  STORAGE_FILESYSTEM_ROOT: '.storage',
};

const roots: string[] = [];

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'melua-storage-'));
  roots.push(root);
  return root;
}

after(async () => {
  await Promise.all(roots.map((root) => rm(root, { recursive: true, force: true })));
});

describe('object storage driver selection', () => {
  // BT-0001-06 / EDGE-0001-03
  it('binds the filesystem fake when no driver is configured', async () => {
    const config = loadConfig(baseEnv);
    const storage = selectObjectStorage({ ...config.storage, filesystemRoot: await temporaryRoot() });

    assert.equal(storage.driver, 'filesystem');
  });

  // BT-0001-06 / EDGE-0001-03
  it('never reads ambient Google credentials when selecting the default driver', async () => {
    const config = loadConfig({ ...baseEnv, GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent/ambient.json' });
    const storage = selectObjectStorage({ ...config.storage, filesystemRoot: await temporaryRoot() });

    assert.equal(storage.driver, 'filesystem');
    assert.ok(await storage.isUsable());
  });

  // BT-0001-06 / EDGE-0001-03
  it('refuses the gcs driver loudly instead of discovering credentials', () => {
    const config = loadConfig({ ...baseEnv, STORAGE_DRIVER: 'gcs' });

    assert.throws(
      () => selectObjectStorage({ ...config.storage, filesystemRoot: '.storage' }),
      /gcs/,
      'selecting gcs must fail loudly in PLAN-0001 rather than fall back or probe credentials',
    );
  });

  it('reports unusable when its root cannot be written', async () => {
    const storage = selectObjectStorage({ driver: 'filesystem', filesystemRoot: '/proc/melua-unwritable' });

    assert.equal(await storage.isUsable(), false);
  });
});
