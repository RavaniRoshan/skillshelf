import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth } from '@/lib/auth';
import { getLibraryItem, getSkill, listLibraryItems, saveLibraryItem, upsertSkill } from '@/lib/db/queries';
import { resetMemory } from '@/lib/db/memory';
import { fetchSkillFacts } from '@/lib/skill-source';
import { isStale, refresh } from '@/lib/refresh';
import { DELETE, PATCH } from '@/app/api/library/[...id]/route';
import { POST } from '@/app/api/refresh/route';
import { facts } from './fixtures';

vi.mock('@/lib/auth', () => ({ auth: vi.fn(async () => ({ user: { name: 'shiva' } })) }));
vi.mock('@/lib/skill-source', () => ({ fetchSkillFacts: vi.fn() }));
vi.mock('@/lib/github', () => ({ fetchGithubFacts: vi.fn(async () => ({})) }));
vi.mock('@/lib/github', () => ({ fetchGithubFacts: vi.fn(async () => ({})) }));

const id = 'anthropics/skills/frontend-design';
const context = { params: Promise.resolve({ id: id.split('/') }) };

beforeEach(() => {
  resetMemory();
  vi.mocked(auth).mockResolvedValue({ user: { name: 'shiva' } } as never);
  vi.mocked(fetchSkillFacts).mockResolvedValue(facts());
});

describe('library item routes', () => {
  it('patches owner fields', async () => {
    await upsertSkill(facts());
    await saveLibraryItem({ skillId: id });
    const res = await PATCH(
      new Request('http://x/api/library/' + id, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'active', notes: 'used it' }),
      }),
      context,
    );
    expect(res.status).toBe(200);
    expect(await getLibraryItem(id)).toMatchObject({ status: 'active', notes: 'used it' });
  });

  it('deletes an item with a slash in its id', async () => {
    await upsertSkill(facts());
    await saveLibraryItem({ skillId: id });
    const res = await DELETE(new Request('http://x/api/library/' + id, { method: 'DELETE' }), context);
    expect(res.status).toBe(204);
    expect(await getLibraryItem(id)).toBeNull();
  });

  it('returns 401 without a session', async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const res = await PATCH(
      new Request('http://x/api/library/' + id, { method: 'PATCH', body: '{}' }),
      context,
    );
    expect(res.status).toBe(401);
  });
});

describe('refresh', () => {
  it('treats facts older than 24 hours as stale', () => {
    expect(isStale({ lastSyncedAt: new Date(Date.now() - 25 * 3600_000).toISOString() })).toBe(true);
    expect(isStale({ lastSyncedAt: new Date().toISOString() })).toBe(false);
  });

  it('refreshes a skill whose upstream fails and keeps old facts', async () => {
    await upsertSkill(facts({ installs: 5 }));
    await saveLibraryItem({ skillId: id, status: 'active' });
    vi.mocked(fetchSkillFacts).mockRejectedValue(new Error('timeout'));
    const { failed } = await refresh([id]);
    expect(failed).toHaveLength(1);
    expect((await getSkill(id))?.installs).toBe(5);
    expect((await getSkill(id))?.lastSyncError).toMatch(/timeout/);
  });

  it('keeps cached facts when an upstream source returns no content', async () => {
    await upsertSkill(facts({ installs: 5, stars: 7, skillMd: 'cached body', skillMdBytes: 100 }));
    vi.mocked(fetchSkillFacts).mockResolvedValue(
      facts({ installs: null, stars: null, skillMd: null, skillMdBytes: null }),
    );
    const result = await refresh([id]);
    expect(result.refreshed).toBe(1);
    const stored = await getSkill(id);
    expect(stored).toMatchObject({ installs: 5, stars: 7, skillMd: 'cached body', skillMdBytes: 100 });
  });

  it('clears the sync error after a successful refresh', async () => {
    await upsertSkill(facts({ installs: 5 }));
    vi.mocked(fetchSkillFacts).mockRejectedValueOnce(new Error('timeout'));
    await refresh([id]);
    vi.mocked(fetchSkillFacts).mockResolvedValue(facts({ installs: 9 }));
    await refresh([id]);
    expect((await getSkill(id))?.installs).toBe(9);
    expect((await getSkill(id))?.lastSyncError).toBeNull();
  });

  it('refreshes stale items through the API', async () => {
    await upsertSkill(facts());
    await saveLibraryItem({ skillId: id });
    const res = await POST(
      new Request('http://x/api/refresh', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ids: [id] }),
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).refreshed).toBe(1);
    expect(await listLibraryItems({})).toHaveLength(1);
  });
});
