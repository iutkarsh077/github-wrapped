import type { Busiest, Wrapped } from "./stats";

const numberFormat = new Intl.NumberFormat("en-US");

export function formatNumber(n: number): string {
  return numberFormat.format(n);
}

/** "2025-08-21" -> "Aug 21" (UTC, so server and client agree). */
export function formatDay(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** "2025-08-21" -> "Thursday" */
export function weekdayOf(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${formatNumber(n)} ${n === 1 ? one : many}`;
}

export function displayName(w: Wrapped): string {
  return w.profile.name?.trim().split(/\s+/)[0] || w.profile.login;
}

export function introLine(w: Wrapped): string {
  const joined = new Date(w.profile.createdAt).getUTCFullYear();
  const years = w.year - joined;
  if (w.isEmpty) return "Let's see what you got up to. (Spoiler: we're curious too.)";
  if (years <= 0) return "Fresh account, big energy. Let's go.";
  if (years >= 10)
    return `${years} years on GitHub. A certified veteran. Let's see how ${w.year} went.`;
  return `${plural(years, "year")} on GitHub. Let's see how ${w.year} went.`;
}

export function totalLine(total: number): string {
  if (total === 0) return "A quiet year. The calm before the commit storm?";
  if (total < 50) return "Small but mighty. Quality over quantity, right?";
  if (total < 365) return "Solid. Your green squares are thriving.";
  if (total < 1000) return "More than one a day. Consistency looks good on you.";
  if (total < 3000) return `${formatNumber(total)} contributions. Touch grass maybe?`;
  return "That's not a hobby, that's a lifestyle.";
}

export function activeDaysLine(active: number, total: number): string {
  if (active === 0) return "Zero active days. Your keyboard is well rested.";
  const share = total > 0 ? active / total : 0;
  if (share >= 0.9) return `Active ${plural(active, "day")}. Do you sleep?`;
  if (share >= 0.5) return `Active ${plural(active, "day")}. More often than not.`;
  return `Showed up on ${plural(active, "day")}.`;
}

export function busiestDayLine(day: Busiest["day"]): string {
  if (!day) return "No busiest day. Every day was equally chill.";
  if (day.count >= 50) return `${plural(day.count, "contribution")} in one day. What happened??`;
  if (day.count >= 15) return `${plural(day.count, "contribution")}. Main character energy.`;
  return `${plural(day.count, "contribution")}. Your personal best.`;
}

const WEEKDAY_LINES: Record<string, string> = {
  Monday: "Monday motivation is real for you.",
  Tuesday: "Tuesdays: when the real work happens.",
  Wednesday: "Midweek peak. Hump day? More like ship day.",
  Thursday: "Thursday is the new Friday.",
  Friday: "Shipping on a Friday. Bold move.",
  Saturday: "Saturdays are for side quests.",
  Sunday: "Sunday coding sessions. Respect.",
};

export function weekdayLine(busiest: Busiest): string {
  if (!busiest.weekday) return "No favourite day yet. Plenty of time.";
  if (busiest.weekendShare > 0.4) return "Weekend? Never heard of it.";
  return WEEKDAY_LINES[busiest.weekday.name] ?? `${busiest.weekday.name}s were your thing.`;
}

export function streakLine(days: number): string {
  if (days === 0) return "No streaks yet. Every legend starts at day one.";
  if (days < 3) return "Short and sweet. Streaks are overrated anyway.";
  if (days < 7) return "A solid little run. Momentum: unlocked.";
  if (days < 30) return `${days} days straight. That's a habit now.`;
  if (days < 100) return "Rest days? Never heard of them.";
  return `${days} days in a row. Are you okay? (Respect.)`;
}

export function languagesLine(langs: readonly { name: string; share: number }[]): string {
  const [top, second] = langs;
  if (!top) return "No languages detected. Mysterious.";
  if (top.share >= 0.8) return `${top.name} loyalist. Monogamy, but make it code.`;
  if (second && top.share - second.share < 0.1) {
    return `${top.name} and ${second.name}, neck and neck.`;
  }
  return `${top.name} on top, but you get around.`;
}

export function topRepoLine(repoCommits: number, totalCommits: number): string {
  const share = totalCommits > 0 ? repoCommits / totalCommits : 0;
  if (share >= 0.5) return `Ride or die: ${Math.round(share * 100)}% of your commits landed here.`;
  if (repoCommits >= 100) return "Your main character repo.";
  return "Your favourite place to push.";
}

export function prsLine(prs: number, reviews: number, issues: number): string {
  if (prs === 0 && reviews === 0 && issues === 0) return "No PRs, no reviews. Straight to main? 👀";
  if (reviews > prs && reviews >= 5)
    return "You review more than you ship. The team's favourite gatekeeper.";
  if (prs >= 100) return `${formatNumber(prs)} PRs. Your merge button is tired.`;
  if (issues > prs) return "More issues than PRs. Professional bug spotter.";
  return "Opened, reviewed, merged. Collaboration looks good on you.";
}

export function starsLine(stars: number): string {
  if (stars === 0) return "No stars yet. Be the star you wish to see.";
  if (stars < 10) return "A few fans. Everyone starts somewhere.";
  if (stars < 100) return "Getting noticed. ⭐";
  if (stars < 1000) return "People actually star your stuff. Respect.";
  if (stars < 100_000) return `${formatNumber(stars)} stars. You're kind of a big deal.`;
  return "That's not a star count, that's a galaxy.";
}

/** "2025-08-26" .. "2025-11-15" -> "Aug 26 → Nov 15" */
export function dateRange(start: string | null, end: string | null): string | null {
  if (!start || !end) return null;
  return start === end ? formatDay(start) : `${formatDay(start)} → ${formatDay(end)}`;
}
