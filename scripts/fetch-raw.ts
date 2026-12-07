/**
 * Print raw GitHub data for a user, optionally saving it as a test fixture.
 *
 *   pnpm fetch-raw <username> [year] [--save <fixture-name>] [--json]
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fetchUser } from "../src/lib/github/fetchUser";
import { usernameSchema, yearSchema } from "../src/lib/schema";

async function main() {
  const args = process.argv.slice(2);
  const flag = (name: string) => {
    const i = args.indexOf(name);
    return i === -1 ? undefined : (args.splice(i, 2)[1] ?? "");
  };
  const save = flag("--save");
  const asJson = args.includes("--json");
  const [usernameArg, yearArg] = args.filter((a) => !a.startsWith("--"));

  const username = usernameSchema.parse(usernameArg);
  const year = yearSchema().parse(yearArg ?? new Date().getUTCFullYear());

  const started = performance.now();
  const { user, rateLimitRemaining } = await fetchUser(username, year);
  const ms = Math.round(performance.now() - started);

  if (asJson) {
    console.log(JSON.stringify(user, null, 2));
  } else {
    const c = user.contributionsCollection;
    const days = c.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
    console.table({
      login: user.login,
      year,
      fetchMs: ms,
      rateLimitRemaining,
      totalContributions: c.contributionCalendar.totalContributions,
      commits: c.totalCommitContributions,
      prs: c.totalPullRequestContributions,
      reviews: c.totalPullRequestReviewContributions,
      issues: c.totalIssueContributions,
      privateContribs: c.restrictedContributionsCount,
      calendarDays: days.length,
      firstDay: days[0]?.date,
      lastDay: days.at(-1)?.date,
      reposContributedTo: c.commitContributionsByRepository.length,
      ownedPublicRepos: user.repositories.totalCount,
    });
  }

  if (save) {
    const path = join("tests", "fixtures", `${save}.json`);
    writeFileSync(path, JSON.stringify({ year, user }, null, 2) + "\n");
    console.log(`Saved ${path}`);
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? `${err.name}: ${err.message}` : err);
  process.exit(1);
});
