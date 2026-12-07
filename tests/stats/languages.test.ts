import { describe, expect, it } from "vitest";
import { FALLBACK_LANGUAGE_COLOR, languageBreakdown, topLanguages } from "@/lib/stats/languages";
import { ownedRepo } from "../helpers";

describe("languageBreakdown", () => {
  it("sums bytes across repos and sorts by share", () => {
    const langs = languageBreakdown([
      ownedRepo("a", [
        ["TypeScript", 600, "#3178c6"],
        ["CSS", 100, "#663399"],
      ]),
      ownedRepo("b", [
        ["TypeScript", 200, "#3178c6"],
        ["Go", 100, null],
      ]),
    ]);
    expect(langs.map((l) => [l.name, l.bytes])).toEqual([
      ["TypeScript", 800],
      ["CSS", 100],
      ["Go", 100],
    ]);
    expect(langs[0]!.share).toBeCloseTo(0.8);
    expect(langs.reduce((a, l) => a + l.share, 0)).toBeCloseTo(1);
    expect(langs[2]!.color).toBe(FALLBACK_LANGUAGE_COLOR);
  });

  it("ignores forks and null repo nodes", () => {
    const langs = languageBreakdown([
      null,
      ownedRepo("fork", [["Java", 10_000, "#b07219"]], { isFork: true }),
      ownedRepo("mine", [["Rust", 50, "#dea584"]]),
    ]);
    expect(langs.map((l) => l.name)).toEqual(["Rust"]);
    expect(langs[0]!.share).toBe(1);
  });

  it("returns [] with no repos or no bytes", () => {
    expect(languageBreakdown([])).toEqual([]);
    expect(languageBreakdown([ownedRepo("empty", [])])).toEqual([]);
    expect(languageBreakdown([ownedRepo("zero", [["C", 0, null]])])).toEqual([]);
  });

  it("topLanguages keeps the top 5", () => {
    const repo = ownedRepo(
      "many",
      ["A", "B", "C", "D", "E", "F", "G"].map((n, i): [string, number, string] => [
        n,
        100 - i,
        "#fff",
      ]),
    );
    expect(topLanguages(languageBreakdown([repo])).map((l) => l.name)).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
  });
});
