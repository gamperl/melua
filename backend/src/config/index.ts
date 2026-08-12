/**
 * Fail-fast configuration schema for the API.
 *
 * Rejection messages name only the offending key. Supplied values never appear, because
 * configuration carries credentials and startup logs are retained.
 */

export type NodeEnvironment = 'local' | 'test' | 'production';
export type StorageDriver = 'filesystem' | 'gcs';

export interface StorageConfig {
  driver: StorageDriver;
  filesystemRoot: string;
}

export interface MongoConfig {
  uri: string;
  database: string;
}

export interface AppConfig {
  nodeEnv: NodeEnvironment;
  port: number;
  mongo: MongoConfig;
  storage: StorageConfig;
}

export class ConfigError extends Error {
  readonly keys: readonly string[];

  constructor(keys: readonly string[]) {
    super(`invalid configuration: ${keys.join(', ')}`);
    this.name = 'ConfigError';
    this.keys = keys;
  }
}

const NODE_ENVIRONMENTS: readonly NodeEnvironment[] = ['local', 'test', 'production'];
const STORAGE_DRIVERS: readonly StorageDriver[] = ['filesystem', 'gcs'];

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const offending: string[] = [];

  const required = (key: string): string => {
    const value = env[key];
    if (value === undefined || value.trim() === '') {
      offending.push(`${key} is required`);
      return '';
    }
    return value;
  };

  const oneOf = <T extends string>(key: string, allowed: readonly T[], fallback: T): T => {
    const value = env[key];
    if (value === undefined || value.trim() === '') return fallback;
    if (!allowed.includes(value as T)) {
      offending.push(`${key} must be one of ${allowed.join(' | ')}`);
      return fallback;
    }
    return value as T;
  };

  const port = ((): number => {
    const value = env.PORT;
    if (value === undefined || value.trim() === '') return 3002;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
      offending.push('PORT must be an integer between 0 and 65535');
      return 3002;
    }
    return parsed;
  })();

  const config: AppConfig = {
    nodeEnv: oneOf('NODE_ENV', NODE_ENVIRONMENTS, 'local'),
    port,
    mongo: {
      uri: required('MONGODB_URI'),
      database: required('MONGODB_DB'),
    },
    storage: {
      driver: oneOf('STORAGE_DRIVER', STORAGE_DRIVERS, 'filesystem'),
      filesystemRoot: env.STORAGE_FILESYSTEM_ROOT?.trim() || '.storage',
    },
  };

  if (offending.length > 0) {
    throw new ConfigError(offending);
  }

  return config;
}
