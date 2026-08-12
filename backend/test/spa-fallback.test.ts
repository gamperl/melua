import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import type { ApiErrorResponse } from '@melua/shared/errors';

import { createApp } from '../src/app';
import type { MongoConnection } from '../src/infra/mongo';
import type { ObjectStorage } from '../src/infra/storage';

const SHELL_MARKER = '<div id="root"></div>';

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

describe('static hosting and SPA fallback', () => {
  let server: Server;
  let baseUrl: string;

  before(async () => {
    // A stand-in for the copied web bundle, so the spec never depends on a prior build.
    const staticRoot = mkdtempSync(path.join(tmpdir(), 'melua-bundle-'));
    writeFileSync(
      path.join(staticRoot, 'index.html'),
      `<!doctype html><html lang="de"><body>${SHELL_MARKER}</body></html>`,
    );
    writeFileSync(path.join(staticRoot, 'robots.txt'), 'User-agent: *\n');

    server = createApp({ mongo: usableMongo(), storage: usableStorage(), staticRoot }).listen(0);
    await new Promise<void>((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    const address = server.address();
    if (address === null || typeof address === 'string') {
      throw new Error('expected a TCP address');
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  // BT-0001-14 / EDGE-0001-06
  it('serves the shell document for an unknown application route', async () => {
    const response = await fetch(`${baseUrl}/recipes/unknown-id/cook`);

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /text\/html/);
    assert.match(await response.text(), new RegExp(SHELL_MARKER));
  });

  // BT-0001-14 / EDGE-0001-06
  it('keeps returning the JSON error contract for an unknown /api path', async () => {
    const response = await fetch(`${baseUrl}/api/recipes/unknown`);

    assert.equal(response.status, 404);
    assert.match(response.headers.get('content-type') ?? '', /application\/json/);
    const body = (await response.json()) as ApiErrorResponse;
    assert.equal(body.error.code, 'not_found');
    assert.ok(body.error.message.length > 0);
  });

  // BT-0001-14 / EDGE-0001-06
  it('answers the JSON error contract rather than the shell for a non-GET application path', async () => {
    const response = await fetch(`${baseUrl}/recipes/new`, { method: 'POST' });

    assert.equal(response.status, 404);
    const body = (await response.json()) as ApiErrorResponse;
    assert.equal(body.error.code, 'not_found');
  });

  // BT-0001-14 / EDGE-0001-06
  it('serves a static bundle file from the static root', async () => {
    const response = await fetch(`${baseUrl}/robots.txt`);

    assert.equal(response.status, 200);
    assert.match(await response.text(), /User-agent/);
  });
});
