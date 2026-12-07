export interface Totals {
  total: number;
  commits: number;
  prs: number;
  reviews: number;
  issues: number;
  /** Private contributions (count only, no details). */
  private: number;
}

export interface Streak {
  length: number;
  /** YYYY-MM-DD, null when length is 0. */
  start: string | null;
  end: string | null;
}

export interface Streaks {
  longest: Streak;
  current: Streak;
}

export interface WeekdayStat {
  /** 0 = Sunday ... 6 = Saturday */
  weekday: number;
  name: string;
  count: number;
  /** 0..1 share of all contributions. */
  share: number;
}

export interface Busiest {
  day: { date: string; count: number } | null;
  month: { month: number; name: string; count: number } | null;
  weekday: WeekdayStat | null;
  weekdays: WeekdayStat[];
  months: { month: number; name: string; count: number }[];
  /** 0..1 share of contributions on Saturday + Sunday. */
  weekendShare: number;
}

export interface ActiveDays {
  active: number;
  total: number;
  /** 0..1 */
  share: number;
}

export interface LanguageStat {
  name: string;
  color: string;
  bytes: number;
  /** 0..1 share of all bytes across the user's own public (non-fork) repos. */
  share: number;
}

export interface TopRepo {
  nameWithOwner: string;
  commits: number;
  stars: number;
  language: { name: string; color: string } | null;
}

export interface Stars {
  total: number;
  forks: number;
  topRepo: { name: string; stars: number } | null;
}

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface Persona {
  id: string;
  name: string;
  emoji: string;
  rarity: Rarity;
  tagline: string;
  /** Other personas the user also qualified for (ids), in priority order. */
  alsoQualifiesFor: string[];
}

export interface Profile {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  createdAt: string;
  followers: number;
}

export interface Wrapped {
  version: number;
  year: number;
  generatedAt: string;
  profile: Profile;
  isEmpty: boolean;
  totals: Totals;
  streaks: Streaks;
  busiest: Busiest;
  activeDays: ActiveDays;
  languages: LanguageStat[];
  topRepos: TopRepo[];
  stars: Stars;
  persona: Persona;
}
