import { describe, expect, it } from "vitest";
import {
  activeDaysLine,
  busiestDayLine,
  dateRange,
  languagesLine,
  prsLine,
  starsLine,
  streakLine,
  topRepoLine,
  displayName,
  formatDay,
  formatNumber,
  introLine,
  plural,
  totalLine,
  weekdayLine,
  weekdayOf,
} from "@/lib/copy";
import { computeWrapped } from "@/lib/stats";
import { busiest } from "@/lib/stats/busiest";
import { FIXTURES, loadFixture } from "./fixtures";

const NOW = new Date("2026-12-07T12:00:00Z");

describe("formatting", () => {
  it("formats numbers, days and plurals", () => {
    expect(formatNumber(12345)).toBe("12,345");
    expect(formatDay("2025-08-21")).toBe("Aug 21");
    expect(formatDay("2025-01-01")).toBe("Jan 1");
    expect(weekdayOf("2025-08-21")).toBe("Thursday");
    expect(plural(1, "day")).toBe("1 day");
    expect(plural(2000, "day")).toBe("2,000 days");
  });
});

describe("copy lines", () => {
  it("totalLine covers every range without NaN", () => {
    for (const n of [0, 1, 49, 50, 364, 999, 2999, 3000, 50_000]) {
      const line = totalLine(n);
      expect(line).toBeTruthy();
      expect(line).not.toMatch(/NaN|undefined/);
    }
    expect(totalLine(0)).toMatch(/quiet/);
    expect(totalLine(1200)).toBe("1,200 contributions. Touch grass maybe?");
  });

  it("activeDaysLine handles zero and near-daily", () => {
    expect(activeDaysLine(0, 365)).toMatch(/well rested/);
    expect(activeDaysLine(340, 365)).toMatch(/sleep/);
    expect(activeDaysLine(1, 0)).toBe("Showed up on 1 day.");
  });

  it("busiestDayLine handles a missing day", () => {
    expect(busiestDayLine(null)).toMatch(/chill/);
    expect(busiestDayLine({ date: "2025-01-01", count: 121 })).toMatch(/What happened/);
  });

  it("weekdayLine prefers the weekend roast", () => {
    const b = busiest([]);
    expect(weekdayLine(b)).toMatch(/No favourite/);
    expect(
      weekdayLine({
        ...b,
        weekendShare: 0.5,
        weekday: { weekday: 6, name: "Saturday", count: 1, share: 1 },
      }),
    ).toBe("Weekend? Never heard of it.");
  });

  it.each(FIXTURES)("%s: intro and name render", (name) => {
    const { user, year } = loadFixture(name);
    const w = computeWrapped(user, year, NOW);
    expect(displayName(w)).toBeTruthy();
    expect(introLine(w)).not.toMatch(/NaN|undefined|-\d/);
  });
});

describe("M6 copy lines", () => {
  it("streakLine covers every range", () => {
    for (const n of [0, 1, 3, 7, 29, 30, 99, 100, 366]) {
      expect(streakLine(n)).toBeTruthy();
    }
    expect(streakLine(0)).toMatch(/day one/);
    expect(streakLine(12)).toBe("12 days straight. That's a habit now.");
  });

  it("languagesLine handles none, loyalists and close races", () => {
    expect(languagesLine([])).toMatch(/Mysterious/);
    expect(languagesLine([{ name: "C", share: 0.97 }])).toMatch(/C loyalist/);
    expect(
      languagesLine([
        { name: "Go", share: 0.45 },
        { name: "Rust", share: 0.4 },
      ]),
    ).toBe("Go and Rust, neck and neck.");
    expect(
      languagesLine([
        { name: "Go", share: 0.6 },
        { name: "Rust", share: 0.2 },
      ]),
    ).toMatch(/get around/);
  });

  it("topRepoLine never divides by zero", () => {
    expect(topRepoLine(5, 0)).toBe("Your favourite place to push.");
    expect(topRepoLine(80, 100)).toMatch(/80%/);
  });

  it("prsLine picks the right roast", () => {
    expect(prsLine(0, 0, 0)).toMatch(/Straight to main/);
    expect(prsLine(3, 10, 0)).toMatch(/gatekeeper/);
    expect(prsLine(150, 10, 0)).toMatch(/150 PRs/);
    expect(prsLine(1, 0, 5)).toMatch(/bug spotter/);
  });

  it("starsLine covers every range", () => {
    for (const n of [0, 5, 50, 500, 5000, 500_000]) expect(starsLine(n)).toBeTruthy();
    expect(starsLine(996_334)).toMatch(/galaxy/);
  });

  it("dateRange formats ranges and single days", () => {
    expect(dateRange(null, null)).toBeNull();
    expect(dateRange("2025-08-26", "2025-11-15")).toBe("Aug 26 → Nov 15");
    expect(dateRange("2025-08-26", "2025-08-26")).toBe("Aug 26");
  });
});
