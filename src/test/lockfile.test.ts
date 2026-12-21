import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth } from '@/lib/auth';
import { getLibraryItem, getSkill } from '@/lib/db/queries';
import { resetMemory } from '@/lib/db/memory';
import { fetchSkillFacts } from '@/lib/skill-source';
import { parseLockfile } from '@/lib/lockfile';
import { POST } from '@/app/api/lockfile/import/route';
import { importRequest, validLock } from './fixtures';

vi.mock('@/lib/auth', () => ({ auth: vi.fn(async () => ({ user: { name: 'shiva' } })) }));
vi.mock('@/lib/skill-source', () => ({ fetchSkillFacts: vi.fn() }));
vi.mock('@/lib/github', () => ({ fetchGithubFacts: vi.fn(async () => ({})) }));

beforeEach(() => {
  resetMemory();
  vi.mocked(auth).mockResolvedValue({ user: { name: 'shiva' } } as never);
});

describe('parseLockfile', () => {
  it('parses v2 lock entries and reports invalid ones', () => {
    const lock = {
      version: 2,
      skills: {
        'frontend-design': {
          source: 'anthropics/skills',
          sourceType: 'github',
          skillPath: 'skills/frontend-design/SKILL.md',
          computedHash: 'abc',
          commit: 'deadbeef',
        },
        broken: { sourceType: 'github' },
        local: { sourceType: 'local', name: 'local-skill' },
      },
    };
    const { entries, skipped } = parseLockfile(JSON.stringify(lock));
    expect(entries).toEqual([
      {
        name: 'frontend-design',
        id: 'anthropics/skills/frontend-design',
        skillPath: 'skills/frontend-design/SKILL.md',
        contentHash: 'abc',
        commit: 'deadbeef',
      },
    ]);
    expect(skipped).toEqual([
      { key: 'broken', reason: expect.any(String) },
      { key: 'local', reason: 'unsupported source type' },
    ]);
  });
});

describe('lockfile import', () => {
  it('imports valid entries even when a later refresh fails', async () => {
    vi.mocked(fetchSkillFacts).mockRejectedValue(new Error('offline'));
    const res = await POST(importRequest(validLock));
    expect(res.status).toBe(200);
    expect((await res.json()).imported).toBe(1);
    expect((await getSkill('anthropics/skills/frontend-design'))?.lastSyncError).toMatch(/offline/);
    expect((await getLibraryItem('anthropics/skills/frontend-design'))?.status).toBe('active');
  });

  it('returns 401 without a session', async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const res = await POST(importRequest(validLock));
    expect(res.status).toBe(401);
  });
});
