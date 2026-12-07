import { describe, expect, it } from "vitest";
import { activeDays, busiest } from "@/lib/stats/busiest";
import { days, year } from "../helpers";

describe("busiest", () => {
  it("returns nulls and zero shares for an empty year", () => {
    const b = busiest(year(2025));
    expect(b.day).toBeNull();
    expect(b.month).toBeNull();
    expect(b.weekday).toBeNull();
    expect(b.weekendShare).toBe(0);
    expect(b.weekdays.every((w) => w.share === 0)).toBe(true);
  });

  it("returns nulls for no days at all", () => {
    const b = busiest([]);
    expect(b.day).toBeNull();
    expect(b.weekendShare).toBe(0);
    expect(b.months).toHaveLength(12);
  });

  it("finds busiest day, month and weekday", () => {
    // 2025-03-12 is a Wednesday; 2025-07-04 a Friday.
    const b = busiest(year(2025, { "2025-03-12": 9, "2025-03-13": 2, "2025-07-04": 5 }));
    expect(b.day).toEqual({ date: "2025-03-12", count: 9 });
    expect(b.month).toEqual({ month: 2, name: "March", count: 11 });
    expect(b.weekday?.name).toBe("Wednesday");
    expect(b.weekdays[5]).toMatchObject({ name: "Friday", count: 5, share: 5 / 16 });
  });

  it("breaks ties by the earliest date / month", () => {
    const b = busiest(year(2025, { "2025-02-01": 4, "2025-05-01": 4 }));
    expect(b.day?.date).toBe("2025-02-01");
    expect(b.month?.name).toBe("February");
  });

  it("computes weekend share", () => {
    // 2025-01-04 Sat, 2025-01-05 Sun, 2025-01-06 Mon
    const b = busiest(days("2025-01-04", [3, 3, 4]));
    expect(b.weekendShare).toBeCloseTo(0.6);
  });
});

describe("activeDays", () => {
  it("counts days with at least one contribution", () => {
    expect(activeDays(days("2025-01-01", [0, 1, 0, 7]))).toEqual({
      active: 2,
      total: 4,
      share: 0.5,
    });
  });
  it("never divides by zero", () => {
    expect(activeDays([])).toEqual({ active: 0, total: 0, share: 0 });
  });
});
