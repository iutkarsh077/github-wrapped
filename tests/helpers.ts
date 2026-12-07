import type { ContributionDay, RawOwnedRepo, RawRepoContribution } from "@/lib/schema";

/** Consecutive calendar days from `start` with the given counts. */
export function days(start: string, counts: readonly number[]): ContributionDay[] {
  const t0 = Date.parse(`${start}T00:00:00Z`);
  return counts.map((contributionCount, i) => {
    const d = new Date(t0 + i * 86_400_000);
    return { date: d.toISOString().slice(0, 10), contributionCount, weekday: d.getUTCDay() };
  });
}

/** Every day of `year` with 0, then overrides by date. */
export function year(y: number, overrides: Record<string, number> = {}): ContributionDay[] {
  const len = (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / 86_400_000;
  return days(`${y}-01-01`, Array<number>(len).fill(0)).map((d) => ({
    ...d,
    contributionCount: overrides[d.date] ?? 0,
  }));
}

export function ownedRepo(
  name: string,
  langs: [string, number, string | null][],
  extra: Partial<RawOwnedRepo> = {},
): RawOwnedRepo {
  return {
    name,
    isFork: false,
    stargazerCount: 0,
    forkCount: 0,
    languages: { edges: langs.map(([n, size, color]) => ({ size, node: { name: n, color } })) },
    ...extra,
  };
}

export function repoContribution(
  nameWithOwner: string,
  commits: number,
  extra: Partial<RawRepoContribution["repository"]> = {},
): RawRepoContribution {
  return {
    repository: {
      nameWithOwner,
      stargazerCount: 0,
      isPrivate: false,
      primaryLanguage: null,
      ...extra,
    },
    contributions: { totalCount: commits },
  };
}
