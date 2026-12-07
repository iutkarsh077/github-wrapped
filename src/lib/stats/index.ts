import type { RawUser } from "../schema";
import { activeDays, busiest } from "./busiest";
import { languageBreakdown, topLanguages } from "./languages";
import { persona } from "./persona";
import { starsEarned, topRepos } from "./repos";
import { streaks } from "./streaks";
import { totals } from "./totals";
import type { Wrapped } from "./types";
import { sortedDays } from "./util";

export * from "./types";

/** Bump when the Wrapped shape changes so stale cache entries are ignored. */
export const WRAPPED_VERSION = 1;

export function computeWrapped(user: RawUser, year: number, now: Date = new Date()): Wrapped {
  const collection = user.contributionsCollection;
  const days = sortedDays(
    collection.contributionCalendar.weeks.flatMap((w) => w.contributionDays),
    year,
  );
  const today = now.toISOString().slice(0, 10);

  const t = totals(collection);
  const s = streaks(days, today);
  const b = busiest(days);
  const breakdown = languageBreakdown(user.repositories.nodes);
  const stars = starsEarned(user.repositories.nodes);

  return {
    version: WRAPPED_VERSION,
    year,
    generatedAt: now.toISOString(),
    profile: {
      login: user.login,
      name: user.name,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt,
      followers: user.followers.totalCount,
    },
    isEmpty: t.total === 0,
    totals: t,
    streaks: s,
    busiest: b,
    activeDays: activeDays(days),
    languages: topLanguages(breakdown),
    topRepos: topRepos(collection.commitContributionsByRepository),
    stars,
    persona: persona({ totals: t, streaks: s, busiest: b, languages: breakdown, stars }),
  };
}
