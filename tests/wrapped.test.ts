import { describe, expect, it, vi } from "vitest";
import { createMemoryCache } from "@/lib/cache";
import { RateLimitedError, UpstreamError, UserNotFoundError } from "@/lib/github/errors";
import type { fetchUser } from "@/lib/github/fetchUser";
import { createMemoryRateLimiter } from "@/lib/rateLimit";
import { createWrappedService, type WrappedDeps } from "@/lib/wrapped";
import { loadFixture } from "./fixtures";

const NOW = new Date("2026-12-07T12:00:00Z");

function setup(fetchImpl?: typeof fetchUser) {
  const { user } = loadFixture("medium");
  const fetch = vi.fn<typeof fetchUser>(
    fetchImpl ?? (async () => ({ user, rateLimitRemaining: 4000 })),
  );
  const deps: WrappedDeps = {
    fetchUser: fetch,
    cache: createMemoryCache(),
    limiter: createMemoryRateLimiter(),
    now: () => NOW,
    defer: (task) => void task(),
  };
  return { getWrapped: createWrappedService(deps), fetch };
}

describe("getWrapped", () => {
  it("validates the username before calling GitHub", async () => {
    const { getWrapped, fetch } = setup();
    const res = await getWrapped("bad_name!", 2025, "ip");
    expect(res).toMatchObject({ ok: false, error: { kind: "invalid_username" } });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("validates the year", async () => {
    const { getWrapped } = setup();
    for (const y of ["2007", "2027", "abc"]) {
      expect(await getWrapped("gaearon", y, "ip")).toMatchObject({
        ok: false,
        error: { kind: "invalid_year" },
      });
    }
  });

  it("defaults to the current year", async () => {
    const { getWrapped, fetch } = setup();
    await getWrapped("gaearon", null, "ip");
    expect(fetch).toHaveBeenCalledWith("gaearon", 2026, NOW);
  });

  it("caches case-insensitively: second call is a hit", async () => {
    const { getWrapped, fetch } = setup();
    const first = await getWrapped("gaearon", "2025", "ip");
    const second = await getWrapped("GAEARON", 2025, "ip");
    expect(first).toMatchObject({ ok: true, cached: false });
    expect(second).toMatchObject({ ok: true, cached: true });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shares one fetch between concurrent requests", async () => {
    const { getWrapped, fetch } = setup();
    const results = await Promise.all([1, 2, 3].map(() => getWrapped("gaearon", 2025, "ip")));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("rate limits cache misses per IP, but not cache hits", async () => {
    const { getWrapped } = setup();
    for (let i = 0; i < 10; i++) await getWrapped(`user${i}`, 2025, "1.1.1.1");
    const blocked = await getWrapped("another", 2025, "1.1.1.1");
    expect(blocked).toMatchObject({ ok: false, error: { kind: "rate_limited" } });
    expect(!blocked.ok && blocked.error.retryAfterSeconds).toBeGreaterThan(0);
    expect((await getWrapped("user0", 2025, "1.1.1.1")).ok).toBe(true); // cached
    expect((await getWrapped("another", 2025, "2.2.2.2")).ok).toBe(true); // other IP
  });

  it.each([
    [new UserNotFoundError("x"), "not_found"],
    [new RateLimitedError(42), "rate_limited"],
    [new UpstreamError("boom"), "upstream"],
    [new Error("GITHUB_TOKEN is not set"), "config"],
    [new Error("weird"), "upstream"],
  ])("maps %s to %s", async (err, kind) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { getWrapped } = setup(async () => {
      throw err;
    });
    expect(await getWrapped("someone", 2025, "ip")).toMatchObject({ ok: false, error: { kind } });
  });

  it("passes GitHub's retry-after through", async () => {
    const { getWrapped } = setup(async () => {
      throw new RateLimitedError(42);
    });
    expect(await getWrapped("someone", 2025, "ip")).toMatchObject({
      error: { retryAfterSeconds: 42 },
    });
  });

  it("does not cache failures", async () => {
    let calls = 0;
    const { user } = loadFixture("medium");
    const { getWrapped } = setup(async () => {
      if (calls++ === 0) throw new UpstreamError("flaky");
      return { user, rateLimitRemaining: 1 };
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await getWrapped("gaearon", 2025, "ip")).ok).toBe(false);
    expect((await getWrapped("gaearon", 2025, "ip")).ok).toBe(true);
  });
});
