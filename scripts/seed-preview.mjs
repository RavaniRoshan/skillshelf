/**
 * Seed the running dev server with preview data.
 * Requires `npm run dev` (DEV_AUTH_BYPASS=1 in .env.local) and AUTH_SECRET.
 */
import { encode } from 'next-auth/jwt';

const secret = process.env.AUTH_SECRET ?? 'dev-preview-secret';
const base = process.env.APP_URL ?? 'http://localhost:3000';
const cookie = 'authjs.session-token';

const token = await encode({
  secret,
  salt: cookie,
  maxAge: 60 * 60 * 8,
  token: { sub: 'dev-owner', name: 'Preview Owner', email: 'preview@localhost', login: 'preview' },
});
const headers = { cookie: `${cookie}=${token}`, 'content-type': 'application/json' };

for (let attempt = 0; attempt < 60; attempt += 1) {
  try {
    if ((await fetch(base + '/sign-in')).ok) break;
  } catch {
    /* server still starting */
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

const lock = JSON.stringify({
  version: 2,
  skills: {
    'frontend-design': { source: 'anthropics/skills', sourceType: 'github', skillPath: 'skills/frontend-design/SKILL.md', computedHash: 'abc', commit: 'deadbeef' },
    'web-design-guidelines': { source: 'vercel-labs/agent-skills', sourceType: 'github', skillPath: 'skills/web-design-guidelines/SKILL.md', computedHash: 'def', commit: 'cafebabe' },
    'code-review': { source: 'mintlify.com', sourceType: 'well-known', name: 'code-review', computedHash: 'ghi' },
  },
});

const importRes = await fetch(base + '/api/lockfile/import', { method: 'POST', headers, body: JSON.stringify({ text: lock }) });
const collectionRes = await fetch(base + '/api/collections', { method: 'POST', headers, body: JSON.stringify({ name: 'Design & UI', color: '#0090ff' }) });
const patchRes = await fetch(base + '/api/library/anthropics/skills/frontend-design', {
  method: 'PATCH',
  headers,
  body: JSON.stringify({ tags: ['ui', 'design'], verdict: 'use-again', notes: 'Great for landing pages.' }),
});

console.log(`import ${importRes.status}, collection ${collectionRes.status}, patch ${patchRes.status}`);
