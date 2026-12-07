import type { RawOwnedRepo } from "../schema";
import type { LanguageStat } from "./types";
import { ratio } from "./util";

export const FALLBACK_LANGUAGE_COLOR = "#a1a1b5";

/**
 * All languages across the user's own public, non-fork repos, weighted by
 * bytes and sorted by share (desc, then name).
 */
export function languageBreakdown(repos: readonly (RawOwnedRepo | null)[]): LanguageStat[] {
  const byName = new Map<string, { color: string; bytes: number }>();
  for (const repo of repos) {
    if (!repo || repo.isFork) continue;
    for (const { size, node } of repo.languages.edges) {
      const entry = byName.get(node.name) ?? {
        color: node.color ?? FALLBACK_LANGUAGE_COLOR,
        bytes: 0,
      };
      entry.bytes += size;
      byName.set(node.name, entry);
    }
  }

  const totalBytes = [...byName.values()].reduce((acc, l) => acc + l.bytes, 0);
  return [...byName.entries()]
    .map(([name, { color, bytes }]) => ({ name, color, bytes, share: ratio(bytes, totalBytes) }))
    .filter((l) => l.bytes > 0)
    .sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name));
}

export function topLanguages(breakdown: readonly LanguageStat[], limit = 5): LanguageStat[] {
  return breakdown.slice(0, limit);
}
