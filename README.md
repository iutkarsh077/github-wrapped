# GitHub Wrapped

Your public GitHub year, as a tap-through story with a shareable card. No login: all data is public and fetched server-side.

## Setup

```bash
pnpm install
cp .env.example .env.local   # add a GITHUB_TOKEN (no scopes needed)
pnpm dev
```

Redis is optional locally: without `UPSTASH_REDIS_*` the app falls back to an in-memory cache.

## Scripts

| Script           | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Start the dev server                        |
| `pnpm build`     | Production build                            |
| `pnpm lint`      | ESLint                                      |
| `pnpm typecheck` | Generate route types and run `tsc --noEmit` |
| `pnpm test`      | Unit tests (Vitest)                         |
| `pnpm format`    | Prettier                                    |
| `pnpm check`     | lint + typecheck + test                     |

See `CLAUDE.md` for the full build plan.
