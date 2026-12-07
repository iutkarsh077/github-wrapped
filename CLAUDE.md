# GitHub Wrapped: Build Plan (for Claude Code)
 
## 1. Goal
Build a "GitHub Wrapped" web app, similar to Spotify Wrapped. A visitor types a GitHub username and gets a vertical, tap-through story of that user's public GitHub activity for a given year, ending in a shareable card.
 
**No login.** Only public data is used. All GitHub calls happen server-side with one app-owned token.
 
## 2. Tech Stack
- Next.js (App Router) + TypeScript, deployed on Vercel
- Tailwind CSS for styling
- Framer Motion for slide transitions and count-up animations
- `@octokit/graphql` for GitHub data (REST via `@octokit/rest` only where GraphQL falls short)
- `@vercel/og` (Satori) for share images
- MongoDB (official `mongodb` driver) for caching computed results and rate limiting
- Zod for validating data shapes
- Vitest for unit tests on the stats functions
- Package manager: pnpm
 
## 3. Environment Variables
```
GITHUB_TOKEN=          # PAT or GitHub App token, no scopes needed (public data only)
MONGODB_URI=           # e.g. MongoDB Atlas connection string
NEXT_PUBLIC_SITE_URL=
```
Provide `.env.example`. Never commit real keys. The token must only be used server-side.
 
## 4. Data Spec (public data only)
For a username and year (default: current year, `from = Jan 1`, `to = Dec 31`):
 
**GraphQL query: `user(login)`**
- `name, login, avatarUrl, bio, createdAt, followers.totalCount`
- `contributionsCollection(from, to)`:
  - `totalCommitContributions`
  - `totalPullRequestContributions`
  - `totalPullRequestReviewContributions`
  - `totalIssueContributions`
  - `restrictedContributionsCount` (private contributions, count only)
  - `contributionCalendar { totalContributions weeks { contributionDays { date contributionCount weekday } } }`
  - `commitContributionsByRepository(maxRepositories: 100) { repository { nameWithOwner stargazerCount primaryLanguage { name color } isPrivate } contributions { totalCount } }`
- `repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, orderBy: {field: STARGAZERS, direction: DESC})`:
  - `name, stargazerCount, forkCount, languages(first: 10, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } }`
 
**Not available without login (do not attempt):** private repo details, private orgs, full commit history timestamps, events older than 90 days.
 
**Optional (phase 2):** commit timestamps for time-of-day stats. Sample commits from the user's top 5 repos via `history(since, until, author)`. Mark the slide as "based on your top repos".
 
## 5. Computed Stats (pure functions in `lib/stats/`)
Each function takes raw API data and returns plain typed objects. Unit-test all of them.
- `totals`: commits, PRs, reviews, issues, total contributions
- `streaks`: longest streak and current streak from the calendar
- `busiest`: busiest day, busiest month, weekday distribution
- `activeDays`: count of days with at least 1 contribution
- `topLanguages`: weight by repo language bytes, top 5 with percentage and color
- `topRepos`: top 5 by commit contributions
- `starsEarned`: total stars across owned public repos
- `persona`: an archetype derived from the stats (see section 6)
- Handle empty or low-activity users gracefully (friendly fallback copy, no NaN, no crashes)
 
## 6. Persona Rules (start simple, easy to extend)
- **Weekend Warrior:** more than 40% of contributions on Sat/Sun
- **Streak Machine:** longest streak of 30 days or more
- **Polyglot:** 5 or more languages with at least 5% each
- **Reviewer:** reviews greater than commits
- **Open Source Star:** stars earned of 100 or more
- **Steady Builder:** default fallback
Put the rules in one config file so they are easy to tweak.
 
## 7. Slides (story format, vertical, tap or swipe to advance)
1. Intro: avatar, "Your {year} in code"
2. Total contributions, with count-up animation
3. Busiest day and month
4. Longest streak
5. Top 3 languages
6. Top repo
7. PRs and reviews summary
8. Stars earned
9. Persona reveal
10. Final summary card with a Share / Download button
 
UI notes: mobile first, big bold numbers, one accent color per slide, dark theme, a progress bar at the top, keyboard arrows on desktop.
 
### Visual Style: Modern, Gen Z
The UI must feel modern, playful and made for sharing, not like a corporate dashboard.
- **Look:** bold, high-contrast, full-bleed slides. Oversized chunky typography (e.g. Space Grotesk, Clash Display, or Bricolage Grotesque for headings; Inter or Geist for body). Mix in a mono font for stats and code flavor.
- **Color:** dark base with vivid neon or electric accents (acid green, hot pink, electric purple, cyan, orange). Use gradients, mesh gradients and subtle grain or noise textures. A different palette per slide, but one consistent system.
- **Shapes and layout:** rounded corners, sticker-style badges, stacked cards, glassmorphism or blurred panels, bento-grid summary card. Slightly off-grid, rotated elements are welcome.
- **Motion:** snappy spring animations, count-up numbers, text that slides or pops in, confetti or sparkle on big moments (persona reveal, streak record), tap feedback. Respect `prefers-reduced-motion`.
- **Copy and tone:** casual, witty and a little roasty, in short punchy lines. Examples: "You pushed code at 2am. Respect.", "Weekend? Never heard of it.", "{n} commits. Touch grass maybe?" Keep it friendly, never mean. Emojis are fine in moderation.
- **Persona card:** treat it like a collectible trading card or a "personality type" reveal, with a name, emoji, stats and rarity-style flair.
- **Share card:** designed for Instagram Stories, WhatsApp status and X. It should be bold enough to be recognizable on its own, with the username, 3 to 4 headline stats, and the persona.
- **Interactions:** tap left/right to navigate, hold to pause, swipe on mobile, like Instagram Stories.
- **Quality bar:** consistent spacing scale, WCAG AA contrast even on neon colors, no layout shift, 60fps animations on mid-range phones.
 
## 8. Routes
- `/`: landing page with a username input and year selector (default current year)
- `/wrapped/[username]`: story experience (`?year=2026`)
- `/api/wrapped/[username]`: returns computed JSON (cached)
- `/api/og/[username]`: share image (1200x630, plus a 1080x1920 story variant)
- `not-found` and error states for: user not found, rate limited, no activity
 
## 9. Caching and Rate Limits
- Cache computed result in MongoDB with key `wrapped:{username}:{year}`, TTL 6 hours (past years: 30 days), expired via a TTL index
- Normalize usernames to lowercase for keys
- Basic per-IP rate limiting on `/api/wrapped` (fixed-window counter in MongoDB)
- If GitHub returns a rate limit error, return a friendly message and a retry-after hint
- Validate the username against `^[a-zA-Z0-9-]{1,39}$` before any call
 
## 10. Project Structure
```
app/
  page.tsx
  wrapped/[username]/page.tsx
  api/wrapped/[username]/route.ts
  api/og/[username]/route.tsx
components/
  slides/ (one component per slide)
  StoryShell.tsx (progress bar, navigation, gestures)
  ShareButton.tsx
lib/
  github/ (client.ts, queries.ts, fetchUser.ts)
  stats/ (totals.ts, streaks.ts, languages.ts, persona.ts, index.ts)
  cache.ts
  schema.ts (zod)
tests/
```
 
## 11. Milestones
1. Scaffold the Next.js project, Tailwind, lint and format config, `.env.example`
2. GitHub client plus the GraphQL query, with a script that prints raw data for a test user
3. Stats functions with unit tests (use fixture JSON, not live calls)
4. `/api/wrapped/[username]` with validation, caching and error handling
5. `StoryShell` plus the first 3 slides, end to end
6. Remaining slides and persona
7. OG share image and Share/Download button
8. Polish: loading "crunching your year" state, error pages, mobile QA, accessibility (reduced-motion support, contrast, keyboard nav)
9. Deploy to Vercel and test with several real usernames (heavy, light, and zero-activity users)
 
## 12. Acceptance Criteria
- Entering a valid public username shows a complete wrapped in under about 5 seconds (uncached)
- Cached repeat loads are near instant
- No token or secret is ever sent to the client
- Invalid, missing, or empty users show a clear message, not a crash
- All stats functions have unit tests and pass
- Works well on a 375px-wide mobile screen
- Lighthouse performance and accessibility scores of 90 or higher on the landing page
 
## 13. Out of Scope for v1
Login, private repo data, team or org wrapped, comparison between users, AI-generated copy. These can be added later.
 
## 14. Working Instructions for Claude Code
- Work milestone by milestone, and commit after each one
- Ask before adding dependencies not listed here
- Keep GitHub fetching and stats computation separate so stats stay testable
- Prefer small, typed, pure functions
- Run lint, type-check and tests before declaring a milestone done
 