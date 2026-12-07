import { MongoClient, type Db } from "mongodb";

const DB_NAME = "github_wrapped";

export const COLLECTIONS = {
  cache: "wrapped_cache",
  rateLimits: "rate_limits",
} as const;

interface MongoGlobal {
  promise?: Promise<Db>;
}

// Reuse one client across hot reloads and warm serverless invocations.
const g = globalThis as typeof globalThis & { __mongo?: MongoGlobal };
const state: MongoGlobal = (g.__mongo ??= {});

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

/** Connected database, or null when MONGODB_URI is not set. */
export async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  state.promise ??= connect(uri).catch((err: unknown) => {
    state.promise = undefined; // allow a retry on the next request
    throw err;
  });
  return state.promise;
}

async function connect(uri: string): Promise<Db> {
  const client = new MongoClient(uri, {
    appName: "github-wrapped",
    serverSelectionTimeoutMS: 3_000,
    maxPoolSize: 10,
  });
  await client.connect();
  const db = client.db(DB_NAME);
  // Idempotent; runs in the background so a cold start doesn't wait on it.
  void ensureIndexes(db).catch((err: unknown) => console.error("[db] index creation failed", err));
  return db;
}

/** TTL indexes: MongoDB deletes documents once `expiresAt` has passed. */
async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection(COLLECTIONS.cache).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection(COLLECTIONS.rateLimits).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
