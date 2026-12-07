import { describe, expect, it } from "vitest";
import { streaks } from "@/lib/stats/streaks";
import { days } from "../helpers";

describe("streaks", () => {
  it("returns zeros for an empty calendar", () => {
    expect(streaks([])).toEqual({
      longest: { length: 0, start: null, end: null },
      current: { length: 0, start: null, end: null },
    });
  });

  it("returns zeros when every day is 0", () => {
    const s = streaks(days("2025-01-01", [0, 0, 0]));
    expect(s.longest.length).toBe(0);
    expect(s.current.length).toBe(0);
  });

  it("finds the longest run and keeps the earliest on ties", () => {
    const s = streaks(days("2025-03-01", [1, 1, 0, 2, 3, 4, 0, 1, 1, 1]));
    expect(s.longest).toEqual({ length: 3, start: "2025-03-04", end: "2025-03-06" });
  });

  it("current streak runs to the last day", () => {
    const s = streaks(days("2025-12-27", [0, 1, 1, 5, 1]));
    expect(s.current).toEqual({ length: 4, start: "2025-12-28", end: "2025-12-31" });
  });

  it("current streak is 0 when the last (non-today) day is empty", () => {
    expect(streaks(days("2025-12-29", [1, 1, 0])).current.length).toBe(0);
  });

  it("does not break the current streak on a still-empty today", () => {
    const s = streaks(days("2026-12-04", [1, 1, 1, 0]), "2026-12-07");
    expect(s.current).toEqual({ length: 3, start: "2026-12-04", end: "2026-12-06" });
  });

  it("treats a gap in dates as a break", () => {
    const gappy = [...days("2025-01-01", [1, 1]), ...days("2025-01-05", [1, 1, 1])];
    const s = streaks(gappy);
    expect(s.longest).toEqual({ length: 3, start: "2025-01-05", end: "2025-01-07" });
    expect(s.current.length).toBe(3);
  });

  it("handles a full-year streak, including leap years", () => {
    const s = streaks(days("2024-01-01", Array<number>(366).fill(1)));
    expect(s.longest).toEqual({ length: 366, start: "2024-01-01", end: "2024-12-31" });
  });
});
