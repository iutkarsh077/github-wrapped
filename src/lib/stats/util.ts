import type { ContributionDay } from "../schema";

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Safe ratio: never NaN or Infinity. */
export function ratio(part: number, whole: number): number {
  return whole > 0 ? part / whole : 0;
}

export function sum(values: readonly number[]): number {
  return values.reduce((acc, v) => acc + v, 0);
}

/** Calendar days sorted by date, de-duplicated and limited to `year` if given. */
export function sortedDays(days: readonly ContributionDay[], year?: number): ContributionDay[] {
  const prefix = year === undefined ? "" : `${year}-`;
  const byDate = new Map<string, ContributionDay>();
  for (const d of days) if (d.date.startsWith(prefix)) byDate.set(d.date, d);
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Days between two YYYY-MM-DD dates (b - a), timezone safe. */
export function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}
