import { GraphqlResponseError } from "@octokit/graphql";
import type { z } from "zod";
import { contributionsResponseSchema, reposResponseSchema, type RawUser } from "../schema";
import { getGithubClient, GITHUB_TIMEOUT_MS } from "./client";
import { RateLimitedError, UpstreamError, UserNotFoundError } from "./errors";
import { CONTRIBUTIONS_QUERY, REPOS_QUERY } from "./queries";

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
  const request = { signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS) };

  // Two smaller queries in parallel are ~40% faster than one combined query.
  let contribData: unknown;
  let reposData: unknown;
  try {
    [contribData, reposData] = await Promise.all([
      gql(CONTRIBUTIONS_QUERY, { login: username, from, to, request }),
      gql(REPOS_QUERY, { login: username, request }),
    ]);
  } catch (err) {
    throw toGitHubError(err, username, now);
  }

  const contributions = parse(contributionsResponseSchema, contribData);
  const repos = parse(reposResponseSchema, reposData);
  // Organizations and unknown logins both come back as `user: null`.
  if (!contributions.user || !repos.user) throw new UserNotFoundError(username);

  return {
    user: { ...contributions.user, repositories: repos.user.repositories },
    rateLimitRemaining: contributions.rateLimit?.remaining ?? null,
  };
}

function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new UpstreamError("Unexpected response shape from GitHub", { cause: parsed.error });
  }
  return parsed.data;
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
