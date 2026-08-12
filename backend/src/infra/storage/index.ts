import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { StorageConfig } from '../../config';

/**
 * The only way the API reaches object storage. Google Cloud Storage guarantees —
 * signed URLs, conditional writes, metadata visibility — stay behind this port so the
 * local filesystem fake can stand in without leaking driver details to callers.
 */
export interface ObjectStorage {
  readonly driver: 'filesystem';
  isUsable(): Promise<boolean>;
}

function createFilesystemStorage(root: string): ObjectStorage {
  return {
    driver: 'filesystem',
    async isUsable() {
      const probe = path.join(root, '.melua-probe');
      try {
        await mkdir(root, { recursive: true });
        await writeFile(probe, '');
        await rm(probe, { force: true });
        return true;
      } catch {
        return false;
      }
    },
  };
}

/**
 * Binds a driver from validated configuration alone. Ambient credential discovery is
 * never attempted: an unimplemented driver fails loudly rather than probing the host.
 */
export function selectObjectStorage(config: StorageConfig): ObjectStorage {
  if (config.driver === 'filesystem') {
    return createFilesystemStorage(config.filesystemRoot);
  }

  throw new Error(`storage driver gcs is not implemented in this release; configure STORAGE_DRIVER=filesystem`);
}
