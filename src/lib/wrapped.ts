import { after } from "next/server";
import {
  cacheKey,
  cacheTtlSeconds,
  createMemoryCache,
  createMongoCache,
  createTieredCache,
  type CacheStore,
} from "./cache";
import { isMongoConfigured } from "./db";
import { RateLimitedError, UpstreamError, UserNotFoundError } from "./github/errors";
import { fetchUser as defaultFetchUser } from "./github/fetchUser";
import {
  createMemoryRateLimiter,
  createMongoRateLimiter,
  RATE_LIMITS,
  type RateLimiter,
} from "./rateLimit";
import { usernameSchema, yearSchema } from "./schema";
import { computeWrapped, type Wrapped } from "./stats";

export type WrappedErrorKind =
  "invalid_username" | "invalid_year" | "not_found" | "rate_limited" | "upstream" | "config";

export interface WrappedError {
  kind: WrappedErrorKind;
  message: string;
  retryAfterSeconds?: number;
}

export type WrappedResult =
  { ok: true; data: Wrapped; cached: boolean } | { ok: false; error: WrappedError };

export interface WrappedDeps {
  fetchUser: typeof defaultFetchUser;
  cache: CacheStore;
  limiter: RateLimiter;
  now: () => Date;
  /** Run work after the response is sent (cache writes). */
  defer: (task: () => Promise<void>) => void;
}

export const ERROR_STATUS: Record<WrappedErrorKind, number> = {
  invalid_username: 400,
  invalid_year: 400,
  not_found: 404,
  rate_limited: 429,
  upstream: 502,
  config: 500,
};

export function createWrappedService(deps: WrappedDeps) {
  // Concurrent requests for the same key share one GitHub fetch.
  const inFlight = new Map<string, Promise<WrappedResult>>();

  return async function getWrapped(
    rawUsername: string,
    rawYear: string | number | null | undefined,
    ip: string,
  ): Promise<WrappedResult> {
    const now = deps.now();

    const username = usernameSchema.safeParse(rawUsername);
    if (!username.success) {
      return fail("invalid_username", "That doesn't look like a GitHub username.");
    }
    const year = yearSchema(now).safeParse(rawYear ?? now.getUTCFullYear());
    if (!year.success) {
      return fail("invalid_year", `Pick a year between 2008 and ${now.getUTCFullYear()}.`);
    }

    const key = cacheKey(username.data, year.data);
    const cached = await deps.cache.get(key, now);
    if (cached) return { ok: true, data: cached, cached: true };

    const limit = await deps.limiter.hit(RATE_LIMITS.fetch, ip, now);
    if (!limit.allowed) {
      return fail(
        "rate_limited",
        "Whoa, speedrunner. Give it a minute and try again.",
        limit.retryAfterSeconds,
      );
    }

    // No awaits between this check and inFlight.set, so concurrent callers can't both miss.
    const pending = inFlight.get(key);
    if (pending) return pending;

    const work = (async (): Promise<WrappedResult> => {
      try {
        const { user } = await deps.fetchUser(username.data, year.data, now);
        const data = computeWrapped(user, year.data, now);
        deps.defer(() => deps.cache.set(key, data, cacheTtlSeconds(year.data, now), now));
        return { ok: true, data, cached: false };
      } catch (err) {
        return toWrappedError(err, username.data);
      }
    })();
    inFlight.set(key, work);
    try {
      return await work;
    } finally {
      inFlight.delete(key);
    }
  };
}

function fail(kind: WrappedErrorKind, message: string, retryAfterSeconds?: number): WrappedResult {
  return {
    ok: false,
    error: { kind, message, ...(retryAfterSeconds ? { retryAfterSeconds } : {}) },
  };
}

function toWrappedError(err: unknown, username: string): WrappedResult {
  if (err instanceof UserNotFoundError) {
    return fail("not_found", `We couldn't find a GitHub user called "${username}".`);
  }
  if (err instanceof RateLimitedError) {
    return fail(
      "rate_limited",
      "GitHub needs a breather (rate limit). Try again shortly.",
      err.retryAfterSeconds,
    );
  }
  if (err instanceof UpstreamError) {
    console.error("[wrapped] upstream error", err.message, err.cause);
    return fail("upstream", "GitHub isn't answering right now. Try again in a bit.");
  }
  console.error("[wrapped] unexpected error", err);
  const isConfig = err instanceof Error && err.message.includes("GITHUB_TOKEN");
  return isConfig
    ? fail("config", "The server is missing its GitHub token.")
    : fail("upstream", "Something went sideways. Try again in a bit.");
}

/** Next's after() when inside a request; otherwise (scripts, tests) run now. */
function deferTask(task: () => Promise<void>): void {
  try {
    after(task);
  } catch {
    void task();
  }
}

const useMongo = isMongoConfigured();

/**
 * Coarse per-instance limit for every API request (cheap, no DB round trip).
 * The global MongoDB limiter guards cache misses, which spend GitHub quota.
 */
export const apiRateLimiter: RateLimiter = createMemoryRateLimiter();

/** App-wide instance (Mongo + in-memory L1 when configured, in-memory otherwise). */
export const getWrapped = createWrappedService({
  fetchUser: defaultFetchUser,
  cache: useMongo
    ? createTieredCache(createMemoryCache(), createMongoCache())
    : createMemoryCache(),
  limiter: useMongo ? createMongoRateLimiter() : createMemoryRateLimiter(),
  now: () => new Date(),
  defer: deferTask,
});
