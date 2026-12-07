import { GraphqlResponseError } from "@octokit/graphql";
import { describe, expect, it } from "vitest";
import { RateLimitedError, UpstreamError, UserNotFoundError } from "@/lib/github/errors";
import { retryAfterFromHeaders, toGitHubError, yearRange } from "@/lib/github/fetchUser";
import { usernameSchema, yearSchema } from "@/lib/schema";
import { FIXTURES, loadFixture } from "./fixtures";

const NOW = new Date("2026-12-07T12:00:00Z");

describe("yearRange", () => {
  it("spans the full UTC year for past years", () => {
    expect(yearRange(2025, NOW)).toEqual({
      from: "2025-01-01T00:00:00.000Z",
      to: "2025-12-31T23:59:59.000Z",
    });
  });
  it("clamps the current year to now", () => {
    expect(yearRange(2026, NOW).to).toBe(NOW.toISOString());
  });
});

describe("input validation", () => {
  it.each(["torvalds", "a", "with-hyphen", "x".repeat(39)])("accepts %s", (u) => {
    expect(usernameSchema.safeParse(u).success).toBe(true);
  });
  it.each(["", "under_score", "x".repeat(40), "a b", "../etc"])("rejects %j", (u) => {
    expect(usernameSchema.safeParse(u).success).toBe(false);
  });
  it("limits years to 2008..current", () => {
    const y = yearSchema(NOW);
    expect(y.safeParse("2026").success).toBe(true);
    expect(y.safeParse(2007).success).toBe(false);
    expect(y.safeParse(2027).success).toBe(false);
  });
});

describe("retryAfterFromHeaders", () => {
  it("prefers retry-after", () => {
    expect(retryAfterFromHeaders({ "retry-after": "30" }, NOW)).toBe(30);
  });
  it("falls back to x-ratelimit-reset", () => {
    const reset = NOW.getTime() / 1000 + 120;
    expect(retryAfterFromHeaders({ "x-ratelimit-reset": String(reset) }, NOW)).toBe(120);
  });
  it("defaults to 60s", () => {
    expect(retryAfterFromHeaders({}, NOW)).toBe(60);
  });
});

describe("toGitHubError", () => {
  const gqlError = (type: string, headers = {}) =>
    new GraphqlResponseError({ method: "POST", url: "/graphql" }, headers, {
      data: {},
      errors: [
        {
          type,
          message: type,
          locations: [{ line: 1, column: 1 }],
          path: ["user"],
          extensions: {},
        },
      ],
    });

  it("maps GraphQL RATE_LIMITED", () => {
    const err = toGitHubError(gqlError("RATE_LIMITED", { "retry-after": "5" }), "x", NOW);
    expect(err).toBeInstanceOf(RateLimitedError);
    expect((err as RateLimitedError).retryAfterSeconds).toBe(5);
  });
  it("maps GraphQL NOT_FOUND", () => {
    expect(toGitHubError(gqlError("NOT_FOUND"), "x", NOW)).toBeInstanceOf(UserNotFoundError);
  });
  it("maps HTTP 403 with exhausted quota to rate limited", () => {
    const err = { status: 403, response: { headers: { "x-ratelimit-remaining": "0" } } };
    expect(toGitHubError(err, "x", NOW)).toBeInstanceOf(RateLimitedError);
  });
  it("maps HTTP 429 to rate limited", () => {
    expect(toGitHubError({ status: 429 }, "x", NOW)).toBeInstanceOf(RateLimitedError);
  });
  it("maps timeouts and unknown errors to upstream", () => {
    const timeout = Object.assign(new Error("t"), { name: "TimeoutError" });
    expect(toGitHubError(timeout, "x", NOW)).toBeInstanceOf(UpstreamError);
    expect(toGitHubError({ status: 502 }, "x", NOW)).toBeInstanceOf(UpstreamError);
    expect(toGitHubError({ status: 403, response: { headers: {} } }, "x", NOW)).toBeInstanceOf(
      UpstreamError,
    );
  });
});

describe("fixtures", () => {
  it.each(FIXTURES)("%s parses against the raw schema", (name) => {
    const { user, year } = loadFixture(name);
    expect(user.login).toBeTruthy();
    expect(year).toBeGreaterThanOrEqual(2008);
  });
});
