import { describe, expect, it } from "vitest";
import {
  fitFontSize,
  ogImagePath,
  parseShareFormat,
  shareCardData,
  shareFileName,
  shareNumber,
  shareText,
  sizedAvatar,
  wrappedPath,
} from "@/lib/share";
import { computeWrapped } from "@/lib/stats";
import { FIXTURES, loadFixture } from "./fixtures";

const NOW = new Date("2026-12-07T12:00:00Z");

function wrappedFor(name: (typeof FIXTURES)[number]) {
  const { year, user } = loadFixture(name);
  return computeWrapped(user, year, NOW);
}

describe("shareNumber", () => {
  it("keeps full numbers below 100k and compacts above", () => {
    expect(shareNumber(0)).toBe("0");
    expect(shareNumber(99_999)).toBe("99,999");
    expect(shareNumber(100_000)).toBe("100K");
    expect(shareNumber(996_312)).toBe("996.3K");
    expect(shareNumber(1_250_000)).toBe("1.3M");
  });
});

describe("sizedAvatar", () => {
  it("sets the size param and keeps existing ones", () => {
    expect(sizedAvatar("https://avatars.githubusercontent.com/u/1?v=4", 240)).toBe(
      "https://avatars.githubusercontent.com/u/1?v=4&s=240",
    );
    expect(sizedAvatar("https://avatars.githubusercontent.com/u/1?s=40", 240)).toBe(
      "https://avatars.githubusercontent.com/u/1?s=240",
    );
  });

  it("returns invalid URLs unchanged", () => {
    expect(sizedAvatar("not a url", 240)).toBe("not a url");
  });
});

describe("shareCardData", () => {
  it.each(FIXTURES)("builds exactly four finite stats for %s", (name) => {
    const card = shareCardData(wrappedFor(name));
    expect(card.stats.map((s) => s.label)).toEqual([
      "Contributions",
      "Longest streak",
      "Top language",
      "Stars earned",
    ]);
    for (const stat of card.stats) {
      expect(stat.value).not.toMatch(/NaN|undefined|null/);
      expect(stat.color).toMatch(/^#[0-9a-f]{6}$/i);
    }
    expect(card.persona.stars).toBeGreaterThanOrEqual(1);
    expect(card.persona.stars).toBeLessThanOrEqual(5);
    expect(card.avatarUrl).toContain("s=240");
  });

  it("reflects the heavy user's headline stats", () => {
    const w = wrappedFor("heavy");
    const card = shareCardData(w);
    expect(card.login).toBe(w.profile.login);
    expect(card.year).toBe(w.year);
    expect(card.persona.name).toBe(w.persona.name);
    expect(card.stats[1]?.value).toBe(`${w.streaks.longest.length} days`);
    expect(card.stats[2]).toMatchObject({
      value: w.languages[0]?.name,
      dot: w.languages[0]?.color,
    });
  });

  it("uses friendly values for a user with no activity", () => {
    const card = shareCardData(wrappedFor("empty"));
    expect(card.stats[0]?.value).toBe("0");
    expect(card.stats[1]?.value).toBe("0 days");
    expect(card.persona.name).toBe("Hibernating");
  });

  it("says 1 day, not 1 days", () => {
    const w = wrappedFor("light");
    const one = { ...w, streaks: { ...w.streaks, longest: { length: 1, start: null, end: null } } };
    expect(shareCardData(one).stats[1]?.value).toBe("1 day");
  });
});

describe("share URLs and names", () => {
  it("builds page and image paths", () => {
    expect(wrappedPath("octocat", 2025)).toBe("/wrapped/octocat?year=2025");
    expect(ogImagePath("octocat", 2025)).toBe("/api/og/octocat?year=2025");
    expect(ogImagePath("octocat", 2025, "story")).toBe("/api/og/octocat?year=2025&format=story");
  });

  it("parses the format param, defaulting to landscape", () => {
    expect(parseShareFormat("story")).toBe("story");
    expect(parseShareFormat("landscape")).toBe("landscape");
    expect(parseShareFormat("square")).toBe("landscape");
    expect(parseShareFormat(null)).toBe("landscape");
  });

  it("names the download file in lowercase", () => {
    expect(shareFileName("Octocat", 2025)).toBe("github-wrapped-octocat-2025.png");
  });

  it("writes share text with the persona and contributions", () => {
    const card = shareCardData(wrappedFor("heavy"));
    const text = shareText(card);
    expect(text).toContain(card.persona.name);
    expect(text).toContain(card.stats[0]!.value);
    expect(text).toContain(String(card.year));
  });
});

describe("fitFontSize", () => {
  it("uses the max size when text is short", () => {
    expect(fitFontSize("@ab", 900, 64, 32)).toBe(64);
  });

  it("shrinks long text to fit", () => {
    const size = fitFontSize("x".repeat(30), 600, 64, 20);
    expect(size).toBeLessThan(64);
    expect(30 * size * 0.6).toBeLessThanOrEqual(601);
  });

  it("never goes below the minimum", () => {
    expect(fitFontSize("x".repeat(500), 300, 64, 24)).toBe(24);
  });

  it("handles empty text", () => {
    expect(fitFontSize("", 300, 64, 24)).toBe(64);
  });
});
