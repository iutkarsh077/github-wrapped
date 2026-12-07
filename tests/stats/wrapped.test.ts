import { describe, expect, it } from "vitest";
import { computeWrapped } from "@/lib/stats";
import { totals } from "@/lib/stats/totals";
import { FIXTURES, loadFixture } from "../fixtures";

const NOW = new Date("2026-12-07T12:00:00Z");

/** Recursively assert no NaN / Infinity anywhere in the output. */
function assertFinite(value: unknown, path = "wrapped"): void {
  if (typeof value === "number") expect(Number.isFinite(value), path).toBe(true);
  else if (Array.isArray(value)) value.forEach((v, i) => assertFinite(v, `${path}[${i}]`));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) assertFinite(v, `${path}.${k}`);
  }
}

describe("computeWrapped on fixtures", () => {
  it.each(FIXTURES)("%s: produces finite, consistent output", (name) => {
    const { user, year } = loadFixture(name);
    const w = computeWrapped(user, year, NOW);
    assertFinite(w);
    expect(w.year).toBe(year);
    expect(w.profile.login).toBe(user.login);
    expect(w.languages.length).toBeLessThanOrEqual(5);
    expect(w.topRepos.length).toBeLessThanOrEqual(5);
    expect(w.streaks.current.length).toBeLessThanOrEqual(w.streaks.longest.length);
    expect(w.activeDays.active).toBeLessThanOrEqual(w.activeDays.total);
    const weekdaySum = w.busiest.weekdays.reduce((a, d) => a + d.count, 0);
    expect(weekdaySum).toBe(w.totals.total);
  });

  it("heavy: sindresorhus 2025", () => {
    const { user, year } = loadFixture("heavy");
    const w = computeWrapped(user, year, NOW);
    expect(w.totals).toMatchObject({ total: 2661, commits: 2284, prs: 73, reviews: 160 });
    expect(w.streaks.longest).toEqual({ length: 82, start: "2025-08-26", end: "2025-11-15" });
    expect(w.busiest.day).toEqual({ date: "2025-08-21", count: 121 });
    expect(w.languages[0]?.name).toBe("JavaScript");
    expect(w.persona.id).toBe("open-source-star");
    expect(w.persona.alsoQualifiesFor).toContain("streak-machine");
  });

  it("light: contributions with zero commits", () => {
    const { user, year } = loadFixture("light");
    const w = computeWrapped(user, year, NOW);
    expect(w.isEmpty).toBe(false);
    expect(w.totals.commits).toBe(0);
    expect(w.topRepos).toEqual([]);
  });

  it("empty: zero activity is Hibernating with null busiest", () => {
    const { user, year } = loadFixture("empty");
    const w = computeWrapped(user, year, NOW);
    expect(w.isEmpty).toBe(true);
    expect(w.persona.id).toBe("hibernating");
    expect(w.busiest.day).toBeNull();
    expect(w.streaks.longest.length).toBe(0);
    expect(w.activeDays).toEqual({ active: 0, total: 365, share: 0 });
  });

  it("current-year: calendar ends today and current streak survives an empty today", () => {
    const { user, year } = loadFixture("current-year");
    const w = computeWrapped(user, year, NOW);
    expect(w.activeDays.total).toBe(341);
    expect(w.streaks.current).toEqual({ length: 50, start: "2026-10-18", end: "2026-12-06" });
  });

  it("totals maps the collection fields", () => {
    const { user } = loadFixture("medium");
    expect(totals(user.contributionsCollection)).toEqual({
      total: 892,
      commits: 640,
      prs: 135,
      reviews: 84,
      issues: 22,
      private: 0,
    });
  });
});
