import { vi } from 'vitest';
import type { SkillFacts, SkillRef } from '@/lib/library';
import { fetchSkillFacts } from '@/lib/skill-source';

export const githubRef: SkillRef = {
  sourceType: 'github',
  source: 'anthropics/skills',
  slug: 'frontend-design',
  id: 'anthropics/skills/frontend-design',
  url: 'https://skills.sh/anthropics/skills/frontend-design',
};

export const wellKnownRef: SkillRef = {
  sourceType: 'well-known',
  source: 'mintlify.com',
  slug: 'mintlify',
  id: 'mintlify.com/mintlify',
  url: 'https://skills.sh/site/mintlify.com/mintlify',
};

export function facts(overrides: Partial<SkillFacts> = {}): SkillFacts {
  return {
    id: githubRef.id,
    sourceType: 'github',
    source: githubRef.source,
    slug: githubRef.slug,
    name: 'frontend-design',
    installs: 1200,
    description: 'Distinctive UI',
    installUrl: 'https://github.com/anthropics/skills',
    repoUrl: 'https://github.com/anthropics/skills',
    stars: 210,
    lastCommitAt: '2026-01-19T00:00:00.000Z',
    archived: false,
    license: 'MIT',
    skillMd: '---\nname: frontend-design\n---\nBody',
    skillMdBytes: 1000,
    contentHash: 'abc',
    isDuplicate: false,
    audits: [],
    fetchedFrom: 'page',
    lastSyncedAt: '2026-01-19T00:00:00.000Z',
    ...overrides,
  };
}

export function mockFacts(overrides: Partial<SkillFacts> = {}): void {
  vi.mocked(fetchSkillFacts).mockResolvedValue(facts(overrides));
}

type GithubMock = {
  repo?: Record<string, unknown>;
  skillMdStatus?: number;
  skillMd?: string;
  tree?: { path: string }[];
};

export function mockGithub(mock: GithubMock = {}): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      const json = (body: unknown, status = 200) =>
        new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

      if (url.includes('/git/trees/')) {
        return json({
          tree: mock.tree ?? [{ path: 'skills/frontend-design/SKILL.md' }],
          default_branch: 'main',
        });
      }
      if (url.includes('/git/blobs/')) {
        return { text: async () => mock.skillMd ?? '---\nname: frontend-design\n---\nBody' };
      }
      if (url.includes('/contents/')) {
        if (mock.skillMdStatus && url.endsWith('/SKILL.md')) {
          return new Response(null, { status: mock.skillMdStatus });
        }
        return json({ content: Buffer.from(mock.skillMd ?? 'Body').toString('base64') });
      }
      if (url.includes('/repos/')) {
        if (url.endsWith('/SKILL.md') || url.includes('/SKILL.md?')) {
          return new Response(null, { status: mock.skillMdStatus ?? 404 });
        }
        return json({
          stargazers_count: mock.repo?.stargazers_count ?? mock.repo?.stars ?? 10,
          pushed_at: '2026-01-19T00:00:00.000Z',
          archived: false,
          license: { spdx_id: 'MIT' },
          default_branch: 'main',
        });
      }
      return new Response(null, { status: 404 });
    }),
  );
}

export function saveRequest(input: unknown): Request {
  const body = typeof input === 'string' ? { input } : input;
  return new Request('http://x/api/library', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function importRequest(text: string): Request {
  return new Request('http://x/api/lockfile/import', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}

export const validLock = JSON.stringify({
  version: 2,
  skills: {
    'frontend-design': {
      source: 'anthropics/skills',
      sourceType: 'github',
      skillPath: 'skills/frontend-design/SKILL.md',
      computedHash: 'abc',
      commit: 'deadbeef',
    },
  },
});
