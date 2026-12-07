import { createHash } from "node:crypto";
import { COLLECTIONS, getDb } from "./db";

export interface RateLimitRule {
  /** Namespace so different limits don't share counters. */
  name: string;
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMITS = {
  /** Every request to /api/wrapped. */
  api: { name: "api", limit: 60, windowSeconds: 60 },
  /** Requests that miss the cache and spend GitHub quota. */
  fetch: { name: "fetch", limit: 10, windowSeconds: 60 },
} as const satisfies Record<string, RateLimitRule>;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Seconds until the current window resets. */
  retryAfterSeconds: number;
}

export interface RateLimiter {
  hit(rule: RateLimitRule, ip: string, now?: Date): Promise<RateLimitResult>;
}

/** Client IP from proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

/** We never store raw IPs. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

function windowFor(rule: RateLimitRule, now: Date) {
  const size = rule.windowSeconds * 1000;
  const start = Math.floor(now.getTime() / size) * size;
  return { start, end: start + size };
}

function result(rule: RateLimitRule, count: number, windowEnd: number, now: Date): RateLimitResult {
  return {
    allowed: count <= rule.limit,
    remaining: Math.max(0, rule.limit - count),
    retryAfterSeconds: Math.max(1, Math.ceil((windowEnd - now.getTime()) / 1000)),
  };
}

export function createMemoryRateLimiter(): RateLimiter {
  const counters = new Map<string, { count: number; end: number }>();
  return {
    async hit(rule, ip, now = new Date()) {
      const { start, end } = windowFor(rule, now);
      const key = `${rule.name}:${hashIp(ip)}:${start}`;
      for (const [k, v] of counters) if (v.end <= now.getTime()) counters.delete(k);
      const entry = counters.get(key) ?? { count: 0, end };
      entry.count++;
      counters.set(key, entry);
      return result(rule, entry.count, end, now);
    },
  };
}

interface RateLimitDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

/** Fixed-window counter in MongoDB. Fails open if the database is unavailable. */
export function createMongoRateLimiter(): RateLimiter {
  return {
    async hit(rule, ip, now = new Date()) {
      const { start, end } = windowFor(rule, now);
      try {
        const db = await getDb();
        if (!db) return result(rule, 0, end, now);
        const doc = await db
          .collection<RateLimitDoc>(COLLECTIONS.rateLimits)
          .findOneAndUpdate(
            { _id: `${rule.name}:${hashIp(ip)}:${start}` },
            { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(end) } },
            { upsert: true, returnDocument: "after" },
          );
        return result(rule, doc?.count ?? 1, end, now);
      } catch (err) {
        console.error("[rate-limit] failed, allowing request", err);
        return result(rule, 0, end, now);
      }
    },
  };
}
