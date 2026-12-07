import { describe, expect, it } from "vitest";
import { starsEarned, topRepos } from "@/lib/stats/repos";
import { ownedRepo, repoContribution } from "../helpers";

describe("topRepos", () => {
  it("sorts by commits, skips private and zero-commit repos, keeps 5", () => {
    const repos = topRepos([
      repoContribution("me/a", 5),
      repoContribution("me/secret", 99, { isPrivate: true }),
      repoContribution("me/b", 20, { primaryLanguage: { name: "Go", color: null } }),
      repoContribution("me/zero", 0),
      ...["c", "d", "e", "f"].map((n) => repoContribution(`me/${n}`, 1)),
    ]);
    expect(repos.map((r) => r.nameWithOwner)).toEqual(["me/b", "me/a", "me/c", "me/d", "me/e"]);
    expect(repos[0]!.language).toEqual({ name: "Go", color: "#a1a1b5" });
  });

  it("returns [] when there are none", () => {
    expect(topRepos([])).toEqual([]);
  });
});

describe("starsEarned", () => {
  it("sums stars and forks and finds the most starred repo", () => {
    expect(
      starsEarned([
        ownedRepo("a", [], { stargazerCount: 10, forkCount: 2 }),
        null,
        ownedRepo("b", [], { stargazerCount: 40, forkCount: 1 }),
      ]),
    ).toEqual({ total: 50, forks: 3, topRepo: { name: "b", stars: 40 } });
  });

  it("has no top repo when nothing is starred", () => {
    expect(starsEarned([ownedRepo("a", [])])).toEqual({ total: 0, forks: 0, topRepo: null });
    expect(starsEarned([])).toEqual({ total: 0, forks: 0, topRepo: null });
  });
});
