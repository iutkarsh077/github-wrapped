import type { ContributionDay } from "../schema";
import type { Streak, Streaks } from "./types";
import { dayDiff } from "./util";

const EMPTY: Streak = { length: 0, start: null, end: null };

/**
 * Longest and current streaks of consecutive days with >= 1 contribution.
 * `days` must be sorted by date. A gap in the dates breaks a streak.
 *
 * Current streak: the run that reaches the last calendar day. If `today` is the
 * last day and has no contributions yet, the run ending yesterday still counts
 * (the day isn't over).
 */
export function streaks(days: readonly ContributionDay[], today?: string): Streaks {
  let longest = EMPTY;
  let run: Streak = EMPTY;
  let prevDate: string | null = null;

  for (const day of days) {
    const contiguous = prevDate !== null && dayDiff(prevDate, day.date) === 1;
    if (day.contributionCount > 0) {
      run =
        run.length > 0 && contiguous
          ? { length: run.length + 1, start: run.start, end: day.date }
          : { length: 1, start: day.date, end: day.date };
      if (run.length > longest.length) longest = run;
    } else {
      run = EMPTY;
    }
    prevDate = day.date;
  }

  return { longest, current: currentStreak(days, today) };
}

function currentStreak(days: readonly ContributionDay[], today?: string): Streak {
  let i = days.length - 1;
  const last = days[i];
  if (!last) return EMPTY;
  if (last.contributionCount === 0 && last.date === today) i--;

  let length = 0;
  let start: string | null = null;
  let end: string | null = null;
  for (; i >= 0; i--) {
    const day = days[i]!;
    if (day.contributionCount === 0) break;
    if (start !== null && dayDiff(day.date, start) !== 1) break;
    end ??= day.date;
    start = day.date;
    length++;
  }
  return length > 0 ? { length, start, end } : EMPTY;
}
