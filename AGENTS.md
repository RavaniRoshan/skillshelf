# AGENTS.md

SkillShelf is a Next.js 15 App Router app over skills.sh: one-owner GitHub auth,
Postgres via Drizzle, and Space UI primitives copied into the repo.

## Commands
- `npm run dev` / `npm run build` / `npm start`
- `npm test` (Vitest); one file: `npx vitest run src/test/skill-ref.test.ts`
- `npm run typecheck`, `npm run lint`
- `npm run test:e2e` (Playwright; starts `next start` on :3000)
- `npm run db:generate`, `npm run db:migrate`, `npm run seed:preview`
- The shell is Windows PowerShell 5.1: chain with `;`, never `&&`.

## Gotchas
- Never run `next build` while the dev server is running: both write `.next`
  and open tabs fail with ChunkLoadError. Stop dev, build, restart.
- E2E refuses to start when port 3000 is taken (`reuseExistingServer: false`).
- No local Postgres. Without `DATABASE_URL`, queries use the in-memory store
  (`src/lib/db/memory.ts`): per-process, shared via globalThis, lost on restart.
  Production throws unless `DATABASE_URL` or `ALLOW_MEMORY_STORE=1` is set.
- Seed a running dev server with `npm run seed:preview` (uses `AUTH_SECRET`,
  default `dev-preview-secret`).
- E2E runs the production server with fake GitHub credentials and an owner
  session cookie signed by `next-auth/jwt` (`e2e/auth.ts`); it sets
  `ALLOW_MEMORY_STORE=1`.
- Vitest cannot import `next-auth` (Next's `next/server` export). Keep pure
  helpers out of `src/lib/auth.ts`; `isAllowedLogin` lives in
  `src/lib/allowed-login.ts` for that reason.

## Layout and conventions
- Alias `@/*` -> `src/*`.
- `src/components/ui/*` are Space UI registry sources (`npx shadcn add
  @spaceui/primitives-*`). Edit only to fix an upstream bug, and note it in the
  commit; `alert.tsx` needed `'use client'`. App components live in
  `src/components/`.
- Tokens: `src/styles/theme.css` overrides Space UI variables;
  `src/app/globals.css` maps them with `@theme inline`. Dark only.
- App code uses semantic utilities only (`bg-card`, `text-muted-foreground`,
  `border-border`), never Tailwind palette classes. Registry files may use them.
- Icons in app code: `@tabler/icons-react`. `lucide-react` only inside primitives.
- Compose Space UI with Base UI's `render` prop, not `asChild`.
- Every `src/app/api/*` handler calls `auth()` first. `src/lib/db`, `env.ts`, and
  `auth.ts` are server-only; pure helpers such as `skill-ref.ts` are shared.
- Route tests call handlers directly:
  `PATCH(req, { params: Promise.resolve({ id: ['owner', 'repo', 'slug'] }) })`.
  Catch-all params are string arrays joined with `/`.
- `landing/` is a static mirror of `src/app/page.tsx`, deployed to GitHub Pages
  by `.github/workflows/pages.yml` on push to master. Keep both in sync.
- Never commit `.env.local`; the template is `.env.example`.

## Deploy
- Vercel project `skillshelf` (team ravani-roshans-projects), production
  https://skillshelf-bay.vercel.app, linked via `.vercel/`.
- Neon Postgres from the Vercel Marketplace. On schema changes run
  `npm run db:generate`, then `npm run db:migrate` with the production
  `DATABASE_URL`.
- The GitHub OAuth app must include
  `https://skillshelf-bay.vercel.app/api/auth/callback/github`.
