import { formatNumber } from "./copy";
import type { Wrapped } from "./stats";
import { ACCENTS, RARITY } from "./theme";

export const INK = "#0a0a0f";
export const PAPER = "#f5f5fa";

export type ShareFormat = "landscape" | "story";

export const SHARE_SIZES: Record<ShareFormat, { width: number; height: number }> = {
  landscape: { width: 1200, height: 630 },
  story: { width: 1080, height: 1920 },
};

export interface ShareStat {
  label: string;
  value: string;
  /** Hex colour for the value. */
  color: string;
  /** Optional colour dot shown next to the label (e.g. language colour). */
  dot?: string;
}

export interface ShareCard {
  login: string;
  year: number;
  avatarUrl: string;
  persona: {
    name: string;
    emoji: string;
    tagline: string;
    rarity: string;
    stars: number;
    color: string;
  };
  /** Exactly four headline stats, in display order. */
  stats: ShareStat[];
}

const compactFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Full number up to 99,999, compact above ("704.1K") so it fits a share tile. */
export function shareNumber(n: number): string {
  return n < 100_000 ? formatNumber(n) : compactFormat.format(n);
}

/** GitHub avatar URL at a given pixel size (keeps existing query params). */
export function sizedAvatar(avatarUrl: string, size: number): string {
  try {
    const url = new URL(avatarUrl);
    url.searchParams.set("s", String(size));
    return url.toString();
  } catch {
    return avatarUrl;
  }
}

export function shareCardData(w: Wrapped): ShareCard {
  const rarity = RARITY[w.persona.rarity];
  const lang = w.languages[0];
  const streak = w.streaks.longest.length;
  return {
    login: w.profile.login,
    year: w.year,
    avatarUrl: sizedAvatar(w.profile.avatarUrl, 240),
    persona: {
      name: w.persona.name,
      emoji: w.persona.emoji,
      tagline: w.persona.tagline,
      rarity: rarity.label,
      stars: rarity.stars,
      color: ACCENTS[rarity.accent].hex,
    },
    stats: [
      { label: "Contributions", value: shareNumber(w.totals.total), color: ACCENTS.acid.hex },
      {
        label: "Longest streak",
        value: `${formatNumber(streak)} ${streak === 1 ? "day" : "days"}`,
        color: ACCENTS.orange.hex,
      },
      { label: "Top language", value: lang?.name ?? "—", color: PAPER, dot: lang?.color },
      { label: "Stars earned", value: shareNumber(w.stars.total), color: ACCENTS.pink.hex },
    ],
  };
}

export function wrappedPath(login: string, year: number): string {
  return `/wrapped/${encodeURIComponent(login)}?year=${year}`;
}

export function ogImagePath(
  login: string,
  year: number,
  format: ShareFormat = "landscape",
): string {
  const base = `/api/og/${encodeURIComponent(login)}?year=${year}`;
  return format === "story" ? `${base}&format=story` : base;
}

export function parseShareFormat(value: string | null | undefined): ShareFormat {
  return value === "story" ? "story" : "landscape";
}

export function shareFileName(login: string, year: number): string {
  return `github-wrapped-${login.toLowerCase()}-${year}.png`;
}

export function shareText(card: Pick<ShareCard, "year" | "persona" | "stats">): string {
  const contributions = card.stats[0]?.value ?? "0";
  return `My ${card.year} GitHub Wrapped: ${contributions} contributions and I'm a ${card.persona.emoji} ${card.persona.name}. What's yours?`;
}

/**
 * Largest font size (px) at which `text` fits in `width`, assuming an average glyph
 * width of `em` (0.6em suits the bold display face). Clamped to [min, max].
 * Satori can't measure text for us, so this is a deliberate estimate.
 */
export function fitFontSize(
  text: string,
  width: number,
  max: number,
  min: number,
  em = 0.6,
): number {
  const chars = Math.max(1, [...text].length);
  return Math.round(Math.min(max, Math.max(min, width / (chars * em))));
}
