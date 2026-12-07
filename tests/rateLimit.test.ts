import { describe, expect, it } from "vitest";
import { clientIp, createMemoryRateLimiter, hashIp } from "@/lib/rateLimit";

const rule = { name: "t", limit: 2, windowSeconds: 60 };
const NOW = new Date("2026-12-07T12:00:10Z");

describe("memory rate limiter", () => {
  it("allows up to the limit per window, then blocks with a retry hint", async () => {
    const rl = createMemoryRateLimiter();
    expect((await rl.hit(rule, "1.1.1.1", NOW)).allowed).toBe(true);
    const second = await rl.hit(rule, "1.1.1.1", NOW);
    expect(second).toMatchObject({ allowed: true, remaining: 0 });
    const third = await rl.hit(rule, "1.1.1.1", NOW);
    expect(third).toMatchObject({ allowed: false, retryAfterSeconds: 50 });
  });

  it("tracks IPs and rules separately", async () => {
    const rl = createMemoryRateLimiter();
    await rl.hit(rule, "1.1.1.1", NOW);
    await rl.hit(rule, "1.1.1.1", NOW);
    expect((await rl.hit(rule, "2.2.2.2", NOW)).allowed).toBe(true);
    expect((await rl.hit({ ...rule, name: "other" }, "1.1.1.1", NOW)).allowed).toBe(true);
  });

  it("resets in the next window", async () => {
    const rl = createMemoryRateLimiter();
    for (let i = 0; i < 3; i++) await rl.hit(rule, "1.1.1.1", NOW);
    expect((await rl.hit(rule, "1.1.1.1", new Date("2026-12-07T12:01:00Z"))).allowed).toBe(true);
  });
});

describe("clientIp", () => {
  it("uses the first x-forwarded-for entry", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" }))).toBe("9.9.9.9");
  });
  it("falls back to x-real-ip, then unknown", () => {
    expect(clientIp(new Headers({ "x-real-ip": "8.8.8.8" }))).toBe("8.8.8.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
  it("hashes IPs so raw addresses are never stored", () => {
    expect(hashIp("1.2.3.4")).toMatch(/^[0-9a-f]{32}$/);
    expect(hashIp("1.2.3.4")).not.toContain("1.2.3.4");
  });
});
