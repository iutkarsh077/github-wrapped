import type { ContributionDay } from "../schema";
import type { ActiveDays, Busiest, WeekdayStat } from "./types";
import { MONTH_NAMES, ratio, sum, WEEKDAY_NAMES } from "./util";

/** Pick the max by `count`; ties go to the earliest item. Null if all are 0. */
function maxByCount<T extends { count: number }>(items: readonly T[]): T | null {
  let best: T | null = null;
  for (const item of items) if (item.count > (best?.count ?? 0)) best = item;
  return best;
}

export function busiest(days: readonly ContributionDay[]): Busiest {
  const total = sum(days.map((d) => d.contributionCount));

  const weekdayCounts = Array<number>(7).fill(0);
  const monthCounts = Array<number>(12).fill(0);
  for (const d of days) {
    weekdayCounts[d.weekday]! += d.contributionCount;
    monthCounts[Number(d.date.slice(5, 7)) - 1]! += d.contributionCount;
  }

  const weekdays: WeekdayStat[] = weekdayCounts.map((count, weekday) => ({
    weekday,
    name: WEEKDAY_NAMES[weekday]!,
    count,
    share: ratio(count, total),
  }));
  const months = monthCounts.map((count, month) => ({ month, name: MONTH_NAMES[month]!, count }));

  const top = maxByCount(days.map((d) => ({ date: d.date, count: d.contributionCount })));

  return {
    day: top,
    month: maxByCount(months),
    weekday: maxByCount(weekdays),
    weekdays,
    months,
    weekendShare: ratio(weekdayCounts[0]! + weekdayCounts[6]!, total),
  };
}

export function activeDays(days: readonly ContributionDay[]): ActiveDays {
  const active = days.filter((d) => d.contributionCount > 0).length;
  return { active, total: days.length, share: ratio(active, days.length) };
}
