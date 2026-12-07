import type { Busiest, LanguageStat, Rarity, Stars, Streaks, Totals } from "./types";

/** Everything a persona rule may look at. */
export interface PersonaInput {
  totals: Totals;
  streaks: Streaks;
  busiest: Busiest;
  /** Full language breakdown (not just the top 5). */
  languages: readonly LanguageStat[];
  stars: Stars;
}

export interface PersonaRule {
  id: string;
  name: string;
  emoji: string;
  rarity: Rarity;
  tagline: string;
  /** When this rule wins, don't list any other personas. */
  exclusive?: boolean;
  matches: (s: PersonaInput) => boolean;
}

/** Tweak thresholds here. */
export const PERSONA_THRESHOLDS = {
  weekendShare: 0.4,
  /** Avoid crowning someone with 2 Saturday commits. */
  weekendMinContributions: 10,
  streakDays: 30,
  polyglotLanguages: 5,
  polyglotMinShare: 0.05,
  reviewerMinReviews: 5,
  starsEarned: 100,
} as const;

const T = PERSONA_THRESHOLDS;

/**
 * Ordered by priority: the first match is the persona, the rest become
 * "also qualifies for". The last rule must always match (fallback).
 */
export const PERSONA_RULES: readonly PersonaRule[] = [
  {
    // Zero public activity this year: no other persona should apply.
    id: "hibernating",
    name: "Hibernating",
    emoji: "💤",
    rarity: "common",
    tagline: "Your keyboard took a well-deserved year off.",
    exclusive: true,
    matches: (s) => s.totals.total === 0,
  },
  {
    id: "open-source-star",
    name: "Open Source Star",
    emoji: "🌟",
    rarity: "legendary",
    tagline: "People star your repos on purpose. Wild.",
    matches: (s) => s.stars.total >= T.starsEarned,
  },
  {
    id: "streak-machine",
    name: "Streak Machine",
    emoji: "🔥",
    rarity: "epic",
    tagline: "Rest days? Never heard of them.",
    matches: (s) => s.streaks.longest.length >= T.streakDays,
  },
  {
    id: "polyglot",
    name: "Polyglot",
    emoji: "🧠",
    rarity: "rare",
    tagline: "You don't pick a language. Languages pick you.",
    matches: (s) =>
      s.languages.filter((l) => l.share >= T.polyglotMinShare).length >= T.polyglotLanguages,
  },
  {
    id: "reviewer",
    name: "The Reviewer",
    emoji: "🔍",
    rarity: "rare",
    tagline: "Fewer commits, more 'nit:'. The codebase thanks you.",
    matches: (s) => s.totals.reviews >= T.reviewerMinReviews && s.totals.reviews > s.totals.commits,
  },
  {
    id: "weekend-warrior",
    name: "Weekend Warrior",
    emoji: "⚔️",
    rarity: "uncommon",
    tagline: "Weekend? You mean extra shipping days.",
    matches: (s) =>
      s.totals.total >= T.weekendMinContributions && s.busiest.weekendShare > T.weekendShare,
  },
  {
    id: "steady-builder",
    name: "Steady Builder",
    emoji: "🧱",
    rarity: "common",
    tagline: "No drama, just shipping. Brick by brick.",
    matches: () => true,
  },
];
