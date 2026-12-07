import { COLLECTIONS, getDb } from "./db";
import { WRAPPED_VERSION, type Wrapped } from "./stats";

const HOUR = 3_600;
const DAY = 24 * HOUR;

export function cacheKey(username: string, year: number): string {
  return `wrapped:${username.toLowerCase()}:${year}`;
}

/** 6 hours for the current year, 30 days for past (finished) years. */
export function cacheTtlSeconds(year: number, now: Date = new Date()): number {
  return year < now.getUTCFullYear() ? 30 * DAY : 6 * HOUR;
}

export interface CacheStore {
  get(key: string, now?: Date): Promise<Wrapped | null>;
  set(key: string, value: Wrapped, ttlSeconds: number, now?: Date): Promise<void>;
}

/** Small in-process cache for local dev without MongoDB. */
export function createMemoryCache(maxEntries = 500): CacheStore {
  const entries = new Map<string, { value: Wrapped; expiresAt: number }>();
  return {
    async get(key, now = new Date()) {
      const hit = entries.get(key);
      if (!hit) return null;
      if (hit.expiresAt <= now.getTime() || hit.value.version !== WRAPPED_VERSION) {
        entries.delete(key);
        return null;
      }
      return hit.value;
    },
    async set(key, value, ttlSeconds, now = new Date()) {
      entries.delete(key);
      entries.set(key, { value, expiresAt: now.getTime() + ttlSeconds * 1000 });
      // Map keeps insertion order: drop the oldest entries first.
      while (entries.size > maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest === undefined) break;
        entries.delete(oldest);
      }
    },
  };
}

interface CacheDoc {
  _id: string;
  version: number;
  value: Wrapped;
  expiresAt: Date;
}

/** MongoDB-backed cache. Errors degrade to a cache miss; they never fail a request. */
export function createMongoCache(): CacheStore {
  const collection = async () => (await getDb())?.collection<CacheDoc>(COLLECTIONS.cache) ?? null;
  return {
    async get(key, now = new Date()) {
      try {
        const doc = await (await collection())?.findOne({ _id: key });
        // The TTL monitor runs about once a minute, so check expiry ourselves too.
        if (!doc || doc.expiresAt <= now || doc.version !== WRAPPED_VERSION) return null;
        return doc.value;
      } catch (err) {
        console.error("[cache] get failed", err);
        return null;
      }
    },
    async set(key, value, ttlSeconds, now = new Date()) {
      try {
        await (
          await collection()
        )?.replaceOne(
          { _id: key },
          { version: value.version, value, expiresAt: new Date(now.getTime() + ttlSeconds * 1000) },
          { upsert: true },
        );
      } catch (err) {
        console.error("[cache] set failed", err);
      }
    },
  };
}

/**
 * In-process L1 in front of a shared L2 (MongoDB): repeat views on a warm
 * instance skip the database round trip. L1 entries live at most `l1TtlSeconds`
 * so instances don't serve data much staler than the shared cache.
 */
export function createTieredCache(l1: CacheStore, l2: CacheStore, l1TtlSeconds = 300): CacheStore {
  return {
    async get(key, now = new Date()) {
      const local = await l1.get(key, now);
      if (local) return local;
      const shared = await l2.get(key, now);
      if (shared) await l1.set(key, shared, l1TtlSeconds, now);
      return shared;
    },
    async set(key, value, ttlSeconds, now = new Date()) {
      await Promise.all([
        l1.set(key, value, Math.min(ttlSeconds, l1TtlSeconds), now),
        l2.set(key, value, ttlSeconds, now),
      ]);
    },
  };
}
