import { MongoClient } from 'mongodb';

/**
 * MongoDB connection lifecycle and its readiness probe. Collections, documents, and
 * indexes are deliberately absent: PLAN-0004 owns the schema.
 */
export interface MongoConnectionOptions {
  uri: string;
  database: string;
  serverSelectionTimeoutMS?: number;
}

export interface MongoConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isUsable(): Promise<boolean>;
}

export function createMongoConnection(options: MongoConnectionOptions): MongoConnection {
  const client = new MongoClient(options.uri, {
    serverSelectionTimeoutMS: options.serverSelectionTimeoutMS ?? 5000,
  });
  let connected = false;

  return {
    async connect() {
      await client.connect();
      connected = true;
    },
    async disconnect() {
      connected = false;
      await client.close();
    },
    async isUsable() {
      if (!connected) return false;
      try {
        await client.db(options.database).command({ ping: 1 });
        return true;
      } catch {
        return false;
      }
    },
  };
}
