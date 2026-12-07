import { z } from "zod";

/** GitHub usernames: alphanumerics and hyphens, 1-39 chars. */
export const usernameSchema = z
  .string()
  .regex(/^[a-zA-Z0-9-]{1,39}$/, "That doesn't look like a GitHub username.");

/** First year GitHub existed, up to the current year. */
export const yearSchema = (now: Date = new Date()) =>
  z.coerce.number().int().min(2008).max(now.getUTCFullYear());

// ---------- Raw GitHub GraphQL response ----------

const languageNode = z.object({ name: z.string(), color: z.string().nullable() });

export const contributionDaySchema = z.object({
  date: z.string(), // YYYY-MM-DD
  contributionCount: z.number().int().nonnegative(),
  weekday: z.number().int().min(0).max(6), // 0 = Sunday
});

export const rawRepoContributionSchema = z.object({
  repository: z.object({
    nameWithOwner: z.string(),
    stargazerCount: z.number().int(),
    isPrivate: z.boolean(),
    primaryLanguage: languageNode.nullable(),
  }),
  contributions: z.object({ totalCount: z.number().int() }),
});

export const rawOwnedRepoSchema = z.object({
  name: z.string(),
  isFork: z.boolean(),
  stargazerCount: z.number().int(),
  forkCount: z.number().int(),
  languages: z.object({
    edges: z.array(z.object({ size: z.number().int(), node: languageNode })),
  }),
});

export const rawUserSchema = z.object({
  name: z.string().nullable(),
  login: z.string(),
  avatarUrl: z.string().url(),
  bio: z.string().nullable(),
  createdAt: z.string(),
  followers: z.object({ totalCount: z.number().int() }),
  contributionsCollection: z.object({
    totalCommitContributions: z.number().int(),
    totalPullRequestContributions: z.number().int(),
    totalPullRequestReviewContributions: z.number().int(),
    totalIssueContributions: z.number().int(),
    restrictedContributionsCount: z.number().int(),
    contributionCalendar: z.object({
      totalContributions: z.number().int(),
      weeks: z.array(z.object({ contributionDays: z.array(contributionDaySchema) })),
    }),
    commitContributionsByRepository: z.array(rawRepoContributionSchema),
  }),
  repositories: z.object({
    totalCount: z.number().int(),
    nodes: z.array(rawOwnedRepoSchema.nullable()),
  }),
});

const rateLimitSchema = z
  .object({ cost: z.number(), remaining: z.number(), resetAt: z.string() })
  .nullable()
  .optional();

/** Response of CONTRIBUTIONS_QUERY. */
export const contributionsResponseSchema = z.object({
  user: rawUserSchema.omit({ repositories: true }).nullable(),
  rateLimit: rateLimitSchema,
});

/** Response of REPOS_QUERY. */
export const reposResponseSchema = z.object({
  user: rawUserSchema.pick({ repositories: true }).nullable(),
});

export type ContributionDay = z.infer<typeof contributionDaySchema>;
export type RawRepoContribution = z.infer<typeof rawRepoContributionSchema>;
export type RawOwnedRepo = z.infer<typeof rawOwnedRepoSchema>;
export type RawUser = z.infer<typeof rawUserSchema>;
