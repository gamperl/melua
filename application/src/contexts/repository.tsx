import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

/**
 * The client data seam. Views read through this provider instead of touching the network
 * or browser storage, so PLAN-0006 can swap the browser implementations for offline-first
 * ones without editing a single view.
 */
export interface ConnectivityRepository {
  isOnline(): boolean;
  /**
   * Confirms reachability with a request. A document restored from the service worker
   * cache can report `navigator.onLine === true` while the network is unreachable, so the
   * flag alone would leave a reopened offline shell claiming to be online.
   */
  probe(): Promise<boolean>;
  /** Registers a listener and returns its unsubscribe function. */
  subscribe(listener: (online: boolean) => void): () => void;
}

export interface Repositories {
  connectivity: ConnectivityRepository;
}

const RepositoryContext = createContext<Repositories | null>(null);

/**
 * A path that is deliberately absent from the precache manifest, so the request reaches the
 * network. Any response proves reachability; only a transport failure means offline.
 */
const PROBE_PATH = '/connectivity-probe';

export const browserConnectivityRepository: ConnectivityRepository = {
  isOnline: () => navigator.onLine,
  async probe() {
    try {
      await fetch(PROBE_PATH, { method: 'HEAD', cache: 'no-store' });
      return true;
    } catch {
      return false;
    }
  },
  subscribe(listener) {
    const online = () => listener(true);
    const offline = () => listener(false);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  },
};

export function RepositoryProvider({ repositories, children }: { repositories: Repositories; children: ReactNode }) {
  return <RepositoryContext.Provider value={repositories}>{children}</RepositoryContext.Provider>;
}

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoryContext);
  if (repositories === null) {
    throw new Error('useRepositories requires a RepositoryProvider ancestor');
  }
  return repositories;
}
