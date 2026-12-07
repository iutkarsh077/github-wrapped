export class UserNotFoundError extends Error {
  readonly kind = "not_found" as const;
  constructor(readonly username: string) {
    super(`GitHub user "${username}" not found`);
    this.name = "UserNotFoundError";
  }
}

export class RateLimitedError extends Error {
  readonly kind = "rate_limited" as const;
  /** Seconds until it is worth retrying. */
  constructor(readonly retryAfterSeconds: number) {
    super(`GitHub rate limit hit, retry in ${retryAfterSeconds}s`);
    this.name = "RateLimitedError";
  }
}

export class UpstreamError extends Error {
  readonly kind = "upstream" as const;
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "UpstreamError";
  }
}

export type GitHubError = UserNotFoundError | RateLimitedError | UpstreamError;
