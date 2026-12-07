import { graphql } from "@octokit/graphql";

export const GITHUB_TIMEOUT_MS = 10_000;

/**
 * Server-side GraphQL client. Reads GITHUB_TOKEN at call time and refuses to
 * run in a browser so the token can never be bundled into client code.
 */
export function getGithubClient(): typeof graphql {
  if (typeof window !== "undefined") {
    throw new Error("The GitHub client must only be used on the server.");
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN is not set. Add it to .env.local (see .env.example).");
  }
  return graphql.defaults({
    headers: { authorization: `bearer ${token}`, "user-agent": "github-wrapped" },
  });
}
