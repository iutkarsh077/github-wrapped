import { describe, expect, it } from "vitest";
import { busiest } from "@/lib/stats/busiest";
import { persona } from "@/lib/stats/persona";
import { PERSONA_RULES, type PersonaInput } from "@/lib/stats/personaRules";
import type { LanguageStat } from "@/lib/stats/types";

const base = (): PersonaInput => ({
  totals: { total: 100, commits: 80, prs: 10, reviews: 5, issues: 5, private: 0 },
  streaks: {
    longest: { length: 5, start: "2025-01-01", end: "2025-01-05" },
    current: { length: 0, start: null, end: null },
  },
  busiest: { ...busiest([]), weekendShare: 0.2 },
  languages: [],
  stars: { total: 3, forks: 0, topRepo: null },
});

const lang = (name: string, share: number): LanguageStat => ({
  name,
  color: "#fff",
  bytes: share * 1000,
  share,
});

describe("persona", () => {
  it("falls back to Steady Builder", () => {
    expect(persona(base())).toMatchObject({ id: "steady-builder", alsoQualifiesFor: [] });
  });

  it("is Hibernating with zero activity, even with lots of stars", () => {
    const input = base();
    input.totals = { total: 0, commits: 0, prs: 0, reviews: 0, issues: 0, private: 0 };
    input.stars.total = 5000;
    expect(persona(input)).toMatchObject({ id: "hibernating", alsoQualifiesFor: [] });
  });

  it("Open Source Star at >= 100 stars", () => {
    const input = base();
    input.stars.total = 100;
    expect(persona(input).id).toBe("open-source-star");
    input.stars.total = 99;
    expect(persona(input).id).toBe("steady-builder");
  });

  it("Streak Machine at >= 30 days", () => {
    const input = base();
    input.streaks.longest.length = 30;
    expect(persona(input).id).toBe("streak-machine");
  });

  it("Polyglot needs 5 languages at >= 5% each", () => {
    const input = base();
    input.languages = ["a", "b", "c", "d"].map((n) => lang(n, 0.2)).concat(lang("e", 0.05));
    expect(persona(input).id).toBe("polyglot");
    input.languages = ["a", "b", "c", "d"].map((n) => lang(n, 0.24)).concat(lang("e", 0.04));
    expect(persona(input).id).toBe("steady-builder");
  });

  it("Reviewer when reviews > commits", () => {
    const input = base();
    input.totals.reviews = 81;
    expect(persona(input).id).toBe("reviewer");
  });

  it("Reviewer needs a minimum number of reviews", () => {
    const input = base();
    input.totals = { total: 3, commits: 0, prs: 0, reviews: 3, issues: 0, private: 0 };
    expect(persona(input).id).toBe("steady-builder");
  });

  it("Weekend Warrior above 40% weekend share with enough activity", () => {
    const input = base();
    input.busiest.weekendShare = 0.41;
    expect(persona(input).id).toBe("weekend-warrior");
    input.busiest.weekendShare = 0.4;
    expect(persona(input).id).toBe("steady-builder");
  });

  it("Weekend Warrior ignores tiny activity", () => {
    const input = base();
    input.totals.total = 2;
    input.busiest.weekendShare = 1;
    expect(persona(input).id).toBe("steady-builder");
  });

  it("uses priority order and lists the other matches", () => {
    const input = base();
    input.stars.total = 500;
    input.streaks.longest.length = 45;
    input.busiest.weekendShare = 0.5;
    expect(persona(input)).toMatchObject({
      id: "open-source-star",
      rarity: "legendary",
      alsoQualifiesFor: ["streak-machine", "weekend-warrior"],
    });
  });

  it("config ends with an always-matching fallback", () => {
    const empty = base();
    empty.totals.total = 1;
    expect(PERSONA_RULES.at(-1)!.matches(empty)).toBe(true);
  });
});
