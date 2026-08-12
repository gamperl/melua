/**
 * Liveness and readiness transport contracts. The API serves these shapes and the
 * client reads them; neither runtime may declare a rival copy.
 */

export const HEALTH_PATH = '/health';
export const READY_PATH = '/ready';

/** Names of the dependencies readiness reports on. */
export type ReadinessDependency = 'mongo' | 'storage';

/** Liveness: true once the process is listening, regardless of dependencies. */
export interface HealthResponse {
  status: 'ok';
}

/** Readiness: ready only when configuration validated and every dependency is usable. */
export interface ReadyResponse {
  status: 'ready' | 'unready';
  checks: Record<ReadinessDependency, boolean>;
}

export function isReady(checks: Record<ReadinessDependency, boolean>): boolean {
  return Object.values(checks).every((usable) => usable);
}
