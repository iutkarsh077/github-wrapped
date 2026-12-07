import { readFileSync } from "node:fs";
import { join } from "node:path";
import { rawUserSchema, type RawUser } from "@/lib/schema";

export const FIXTURES = ["heavy", "medium", "light", "empty", "current-year"] as const;
export type FixtureName = (typeof FIXTURES)[number];

export function loadFixture(name: FixtureName): { year: number; user: RawUser } {
  const json = JSON.parse(readFileSync(join(__dirname, `${name}.json`), "utf8"));
  return { year: json.year, user: rawUserSchema.parse(json.user) };
}
