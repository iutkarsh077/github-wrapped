import type { RawOwnedRepo, RawRepoContribution } from "../schema";
import { FALLBACK_LANGUAGE_COLOR } from "./languages";
import type { Stars, TopRepo } from "./types";

/** Top public repos by commit contributions this year (desc, then name). */
export function topRepos(contribs: readonly RawRepoContribution[], limit = 5): TopRepo[] {
  return contribs
    .filter((c) => !c.repository.isPrivate && c.contributions.totalCount > 0)
    .map((c) => ({
      nameWithOwner: c.repository.nameWithOwner,
      commits: c.contributions.totalCount,
      stars: c.repository.stargazerCount,
      language: c.repository.primaryLanguage
        ? {
            name: c.repository.primaryLanguage.name,
            color: c.repository.primaryLanguage.color ?? FALLBACK_LANGUAGE_COLOR,
          }
        : null,
    }))
    .sort((a, b) => b.commits - a.commits || a.nameWithOwner.localeCompare(b.nameWithOwner))
    .slice(0, limit);
}

/** Stars and forks across owned public repos (all-time, top 100 by stars). */
export function starsEarned(repos: readonly (RawOwnedRepo | null)[]): Stars {
  let total = 0;
  let forks = 0;
  let topRepo: Stars["topRepo"] = null;
  for (const repo of repos) {
    if (!repo) continue;
    total += repo.stargazerCount;
    forks += repo.forkCount;
    if (repo.stargazerCount > (topRepo?.stars ?? 0)) {
      topRepo = { name: repo.name, stars: repo.stargazerCount };
    }
  }
  return { total, forks, topRepo };
}
