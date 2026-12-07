import type { RawUser } from "../schema";
import type { Totals } from "./types";

export function totals(collection: RawUser["contributionsCollection"]): Totals {
  return {
    total: collection.contributionCalendar.totalContributions,
    commits: collection.totalCommitContributions,
    prs: collection.totalPullRequestContributions,
    reviews: collection.totalPullRequestReviewContributions,
    issues: collection.totalIssueContributions,
    private: collection.restrictedContributionsCount,
  };
}
