// Dev helper: print the computed Wrapped for a fixture. `pnpm tsx scripts/compute.ts heavy`
import { computeWrapped } from "../src/lib/stats";
import { loadFixture, type FixtureName } from "../tests/fixtures";

const name = (process.argv[2] ?? "heavy") as FixtureName;
const { user, year } = loadFixture(name);
const w = computeWrapped(user, year, new Date("2026-12-07T12:00:00Z"));
console.log(
  JSON.stringify(
    { ...w, busiest: { ...w.busiest, weekdays: undefined, months: undefined } },
    null,
    2,
  ),
);
