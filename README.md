# SkillShelf

A personal shelf for agent skills discovered on [skills.sh](https://skills.sh). Save a skill in one step, tag it, record an honest verdict, compare similar skills, and estimate how much context your active skills consume.

## Stack

Next.js 15 App Router, React 19, Postgres with Drizzle, Auth.js v5 (GitHub), Tailwind CSS v4, and [Space UI](https://www.spaceui.one/) primitives installed as source through the shadcn registry. UI tokens live in `src/styles/theme.css`.

## Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | for persistence | Postgres connection string. Without it the app uses an in-memory store that resets on restart. |
| `AUTH_SECRET` | yes | Random string used to sign session JWTs. |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | yes | GitHub OAuth app credentials. |
| `ALLOWED_GITHUB_LOGIN` | yes | Only this GitHub login may sign in. |
| `VERCEL_OIDC_TOKEN` | no | Enables the documented skills.sh API; otherwise the app parses public pages. |
| `GITHUB_TOKEN` | no | Raises GitHub API rate limits for enrichment. |
| `APP_URL` | no | Origin used by the browser extension. |

Generate and apply migrations, then start the app:

```bash
npm run db:generate
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. Anonymous visitors are redirected to `/sign-in`.

## Tests

```bash
npm test          # Vitest unit and route tests
npm run typecheck
npm run build
npx playwright install chromium   # first time only
npm run test:e2e
```

## Browser extension

Load `extension/` as an unpacked Chrome extension, set `APP_URL` in its options, then right-click a skills.sh page and choose **Save to SkillShelf**. See `extension/README.md`.

## Notes

- The skills.sh API requires a Vercel OIDC bearer token; unauthenticated calls fall back to public page parsing (with GitHub enrichment when available).
- Unknown facts stay `null` and render as a dash, never as zero.
- Re-saving a skill refreshes cached facts but never overwrites notes, tags, status, verdict, or collection.
