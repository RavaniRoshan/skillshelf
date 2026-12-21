<div align="center">

```
┌────────────────────┐
│     SKILLSHELF     │
└────────────────────┘
```

# SkillShelf

**A shelf for the skills you keep.**

Save, tag, compare, and measure agent skills from [skills.sh](https://skills.sh).

[![Next.js](https://img.shields.io/badge/Next.js-15-000?style=flat-square&logo=nextdotjs&logoColor=ededed)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-000?style=flat-square&logo=react&logoColor=ededed)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-000?style=flat-square&logo=typescript&logoColor=ededed)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-000?style=flat-square&logo=tailwindcss&logoColor=ededed)](https://tailwindcss.com)
[![Postgres](https://img.shields.io/badge/Postgres-Drizzle-000?style=flat-square&logo=postgresql&logoColor=ededed)](https://orm.drizzle.team)
[![Space UI](https://img.shields.io/badge/UI-Space_UI-000?style=flat-square&logoColor=ededed)](https://www.spaceui.one)

</div>

![SkillShelf landing page](./landing/og.png)

skills.sh is a great public directory, but it has no shelf: no saves, no notes, no verdicts. SkillShelf is the private memory layer for one owner. Paste a skills.sh URL, keep what matters, and know what your installed skills cost in context.

## What it does

- **Save in one step** from a pasted URL, a raw skill ID, or the browser extension.
- **Keep the facts** (installs, stars, repo, license, `SKILL.md`) refreshed from skills.sh and GitHub.
- **Annotate honestly**: status, verdict, tags, collections, and notes that never get overwritten by a re-save.
- **Compare** up to four skills side by side, including unsaved ones.
- **Measure context**: total `SKILL.md` bytes and an estimated token count for active skills.
- **Import `skills-lock.json` v2** so what is installed locally shows up as active.

## Stack

Next.js 15 App Router · React 19 · TypeScript strict · Postgres with Drizzle · Auth.js v5 (GitHub) · Tailwind CSS v4 · [Space UI](https://www.spaceui.one/) primitives installed as source through the shadcn registry · Vitest · Playwright

## Quick start

```bash
npm install
cp .env.example .env.local
npm run db:generate
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`.

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | in production | Postgres connection string. In development the app falls back to an in-memory store that resets on restart. |
| `AUTH_SECRET` | yes | Random string used to sign session JWTs. |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | yes | GitHub OAuth app credentials. |
| `ALLOWED_GITHUB_LOGIN` | yes | The only GitHub login allowed to sign in. |
| `VERCEL_OIDC_TOKEN` | no | Enables the documented skills.sh API; otherwise public pages are parsed. |
| `GITHUB_TOKEN` | no | Raises GitHub API rate limits for enrichment. |
| `APP_URL` | no | Origin used by the browser extension. |
| `DEV_AUTH_BYPASS` | no | Local preview sign-in. Ignored in production. |

## GitHub sign-in

1. Create an OAuth app at https://github.com/settings/developers.
2. Add callback URLs: `http://localhost:3000/api/auth/callback/github` and `https://<your-domain>/api/auth/callback/github`.
3. Put the client ID and secret in `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`.
4. Set `ALLOWED_GITHUB_LOGIN` to your username. Other accounts are denied.

Sessions are signed JWT cookies. GitHub access tokens are never stored.

## Deploy to Vercel

1. **Import the repo** at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js; keep the default build (`next build`).
2. **Add a Postgres database** from the Vercel Marketplace (Neon, Supabase, ...) and copy its pooled connection string into `DATABASE_URL`. The serverless driver opens up to five connections per instance, so pooled URLs matter.
3. **Set environment variables** for Production: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `ALLOWED_GITHUB_LOGIN`. Optionally `GITHUB_TOKEN`.
4. **Add the production callback URL** to the GitHub OAuth app: `https://<your-domain>/api/auth/callback/github`.
5. **Run migrations once** against the production database:

   ```bash
   $env:DATABASE_URL = "postgres://..."
   npm run db:migrate
   ```

6. **Deploy**, then sign in with the allowed GitHub account.

`DATABASE_URL` is enforced in production: without it (or an explicit `ALLOW_MEMORY_STORE=1`) the app refuses to serve data from the in-memory store instead of silently losing it.

## Tests

```bash
npm test          # Vitest unit and route tests
npm run typecheck
npm run build
npx playwright install chromium   # first time only
npm run test:e2e
```

## Browser extension

Load `extension/` as an unpacked Chrome extension, set `APP_URL` in its options, then right-click a skills.sh page and choose **Save to SkillShelf**. See [`extension/README.md`](./extension/README.md).

## Project layout

```
src/app/          Pages and route handlers
src/components/   SkillShelf components and Space UI primitives (ui/)
src/lib/          Skills.sh adapter, GitHub enrichment, DB queries, auth
src/styles/       skills.sh tokens mapped onto Space UI variables
landing/          Static landing page deployed to GitHub Pages
extension/        Manifest V3 save-page extension
```

## Notes

- The skills.sh API requires a Vercel OIDC bearer token; unauthenticated calls fall back to public page parsing, then GitHub enrichment.
- Unknown facts stay `null` and render as a dash, never zero.
- Re-saving a skill refreshes cached facts but never touches notes, tags, status, verdict, or collection.
- Design language and launch notes live in [`BRAND.md`](./BRAND.md).
