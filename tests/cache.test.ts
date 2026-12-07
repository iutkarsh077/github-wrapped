import { describe, expect, it } from "vitest";
import { cacheKey, cacheTtlSeconds, createMemoryCache, createTieredCache } from "@/lib/cache";
import { computeWrapped, WRAPPED_VERSION } from "@/lib/stats";
import { loadFixture } from "./fixtures";

const NOW = new Date("2026-12-07T12:00:00Z");
const sample = () => {
  const { user, year } = loadFixture("medium");
  return computeWrapped(user, year, NOW);
};

describe("cache keys and TTLs", () => {
  it("normalizes usernames to lowercase", () => {
    expect(cacheKey("GaeARon", 2025)).toBe("wrapped:gaearon:2025");
  });
  it("uses 6h for the current year and 30d for past years", () => {
    expect(cacheTtlSeconds(2026, NOW)).toBe(6 * 3600);
    expect(cacheTtlSeconds(2025, NOW)).toBe(30 * 86400);
  });
});

describe("memory cache", () => {
  it("returns values until they expire", async () => {
    const cache = createMemoryCache();
    const value = sample();
    await cache.set("k", value, 60, NOW);
    expect(await cache.get("k", new Date(NOW.getTime() + 59_000))).toEqual(value);
    expect(await cache.get("k", new Date(NOW.getTime() + 60_000))).toBeNull();
  });

  it("ignores entries from an older Wrapped version", async () => {
    const cache = createMemoryCache();
    await cache.set("k", { ...sample(), version: WRAPPED_VERSION - 1 }, 60, NOW);
    expect(await cache.get("k", NOW)).toBeNull();
  });

  it("evicts the oldest entries past the size limit", async () => {
    const cache = createMemoryCache(2);
    const value = sample();
    for (const k of ["a", "b", "c"]) await cache.set(k, value, 60, NOW);
    expect(await cache.get("a", NOW)).toBeNull();
    expect(await cache.get("c", NOW)).not.toBeNull();
  });
});

describe("tiered cache", () => {
  it("serves from L1, falls back to L2 and backfills L1", async () => {
    const l1 = createMemoryCache();
    const l2 = createMemoryCache();
    const cache = createTieredCache(l1, l2, 60);
    const value = sample();

    await l2.set("k", value, 3600, NOW);
    expect(await l1.get("k", NOW)).toBeNull();
    expect(await cache.get("k", NOW)).toEqual(value);
    expect(await l1.get("k", NOW)).toEqual(value); // backfilled

    // L1 expires sooner than L2.
    const later = new Date(NOW.getTime() + 120_000);
    expect(await l1.get("k", later)).toBeNull();
    expect(await cache.get("k", later)).toEqual(value);
  });

  it("writes to both levels, capping the L1 TTL", async () => {
    const l1 = createMemoryCache();
    const l2 = createMemoryCache();
    await createTieredCache(l1, l2, 60).set("k", sample(), 3600, NOW);
    const later = new Date(NOW.getTime() + 120_000);
    expect(await l1.get("k", later)).toBeNull();
    expect(await l2.get("k", later)).not.toBeNull();
  });
});
