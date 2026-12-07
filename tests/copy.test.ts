import { describe, expect, it } from "vitest";
import {
  activeDaysLine,
  busiestDayLine,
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
