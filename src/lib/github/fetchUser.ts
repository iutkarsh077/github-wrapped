import { GraphqlResponseError } from "@octokit/graphql";
import { rawResponseSchema, type RawUser } from "../schema";
import { getGithubClient, GITHUB_TIMEOUT_MS } from "./client";
import { RateLimitedError, UpstreamError, UserNotFoundError } from "./errors";
import { WRAPPED_QUERY } from "./queries";

export interface YearRange {
  from: string;
  to: string;
}

/** Jan 1 to Dec 31 (UTC), clamped to `now` for the current year. */
export function yearRange(year: number, now: Date = new Date()): YearRange {
  const from = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
  const to = end > now ? now : end;
  return { from: from.toISOString(), to: to.toISOString() };
}

export interface FetchUserResult {
  user: RawUser;
  rateLimitRemaining: number | null;
}

export async function fetchUser(
  username: string,
  year: number,
  now: Date = new Date(),
): Promise<FetchUserResult> {
  const gql = getGithubClient();
  const { from, to } = yearRange(year, now);

  let data: unknown;
  try {
    data = await gql(WRAPPED_QUERY, {
      login: username,
      from,
      to,
      request: { signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS) },
    });
  } catch (err) {
    throw toGitHubError(err, username, now);
  }

  const parsed = rawResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new UpstreamError("Unexpected response shape from GitHub", { cause: parsed.error });
  }
  // Organizations and unknown logins both come back as `user: null`.
  if (!parsed.data.user) throw new UserNotFoundError(username);

  return {
    user: parsed.data.user,
    rateLimitRemaining: parsed.data.rateLimit?.remaining ?? null,
  };
}

interface HttpLikeError {
  status?: number;
  response?: { headers?: Record<string, string | number | undefined> };
}

/** Map octokit / network failures to our typed errors. Exported for tests. */
export function toGitHubError(err: unknown, username: string, now: Date = new Date()): Error {
  if (err instanceof GraphqlResponseError) {
    const types = (err.errors ?? []).map((e) => (e as { type?: string }).type);
    if (types.includes("RATE_LIMITED")) {
      return new RateLimitedError(retryAfterFromHeaders(err.headers, now));
    }
    if (types.includes("NOT_FOUND")) return new UserNotFoundError(username);
    return new UpstreamError(err.message, { cause: err });
  }

  if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
    return new UpstreamError("GitHub took too long to respond", { cause: err });
  }

  const http = err as HttpLikeError;
  if (http?.status === 403 || http?.status === 429) {
    const headers = http.response?.headers ?? {};
    const isRateLimit =
      http.status === 429 || headers["x-ratelimit-remaining"] === "0" || "retry-after" in headers;
    if (isRateLimit) return new RateLimitedError(retryAfterFromHeaders(headers, now));
  }
  if (http?.status === 404) return new UserNotFoundError(username);

  return new UpstreamError(err instanceof Error ? err.message : "GitHub request failed", {
    cause: err,
  });
}

export function retryAfterFromHeaders(
  headers: Record<string, string | number | undefined> | undefined,
  now: Date = new Date(),
): number {
  const retryAfter = Number(headers?.["retry-after"]);
  if (Number.isFinite(retryAfter) && retryAfter > 0) return Math.ceil(retryAfter);
  const reset = Number(headers?.["x-ratelimit-reset"]); // epoch seconds
  if (Number.isFinite(reset) && reset > 0) {
    return Math.max(1, Math.ceil(reset - now.getTime() / 1000));
  }
  return 60;
}
