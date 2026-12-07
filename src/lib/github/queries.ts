/**
 * The data from CLAUDE.md section 4, split into two queries that run in
 * parallel: GitHub resolves each half in ~2-3s for heavy users, but ~5s combined.
 */

/** Profile + contributions for one year. `from`/`to` must span at most one year. */
export const CONTRIBUTIONS_QUERY = /* GraphQL */ `
  query WrappedContributions($login: String!, $from: DateTime!, $to: DateTime!) {
    rateLimit {
      cost
      remaining
      resetAt
    }
    user(login: $login) {
      name
      login
      avatarUrl(size: 400)
      bio
      createdAt
      followers {
        totalCount
      }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalIssueContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
        commitContributionsByRepository(maxRepositories: 100) {
          repository {
            nameWithOwner
            stargazerCount
            isPrivate
            primaryLanguage {
              name
              color
            }
          }
          contributions {
            totalCount
          }
        }
      }
    }
  }
`;

/** Owned public repos (all-time) with languages, for stars and top languages. */
export const REPOS_QUERY = /* GraphQL */ `
  query WrappedRepos($login: String!) {
    user(login: $login) {
      repositories(
        ownerAffiliations: OWNER
        privacy: PUBLIC
        first: 100
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        totalCount
        nodes {
          name
          isFork
          stargazerCount
          forkCount
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
    }
  }
`;
