import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth } from '@/lib/auth';
import { fetchGithubFacts } from '@/lib/github';
import { fetchSkillFacts } from '@/lib/skill-source';
import { updateLibraryItem } from '@/lib/db/queries';
import { resetMemory } from '@/lib/db/memory';
import { POST as resolvePost } from '@/app/api/skills/resolve/route';
import { GET as libraryGet, POST } from '@/app/api/library/route';
import { facts, saveRequest } from './fixtures';

vi.mock('@/lib/auth', () => ({ auth: vi.fn(async () => ({ user: { name: 'shiva' } })) }));
vi.mock('@/lib/skill-source', () => ({ fetchSkillFacts: vi.fn() }));
vi.mock('@/lib/github', () => ({ fetchGithubFacts: vi.fn(async () => ({})) }));

beforeEach(() => {
  resetMemory();
  vi.mocked(auth).mockResolvedValue({ user: { name: 'shiva' } } as never);
  vi.mocked(fetchSkillFacts).mockResolvedValue(facts());
  vi.mocked(fetchGithubFacts).mockResolvedValue({});
});

describe('save flow', () => {
  it('saves a pasted URL and returns 201', async () => {
    const res = await POST(saveRequest('https://skills.sh/anthropics/skills/frontend-design'));
    expect(res.status).toBe(201);
    expect((await res.json()).item.skillId).toBe('anthropics/skills/frontend-design');
  });

  it('returns 200 and preserves notes on the second save', async () => {
    const id = 'anthropics/skills/frontend-design';
    const first = await POST(saveRequest(id));
    await updateLibraryItem(id, { notes: 'keep' });
    const res = await POST(saveRequest(id));
    expect(first.status).toBe(201);
    expect(res.status).toBe(200);
    expect((await res.json()).item.notes).toBe('keep');
  });

  it('returns 400 for a non-skills.sh URL', async () => {
    const res = await POST(saveRequest('https://example.com/x'));
    expect(res.status).toBe(400);
  });

  it('returns 401 without a session', async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const res = await POST(saveRequest('anthropics/skills/frontend-design'));
    expect(res.status).toBe(401);
  });

  it('resolves facts and duplicate candidates without saving', async () => {
    const res = await resolvePost(saveRequest('anthropics/skills/frontend-design'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.facts.name).toBe('frontend-design');
    expect(Array.isArray(body.duplicates)).toBe(true);
  });

  it('includes the saved item in resolve results', async () => {
    const id = 'anthropics/skills/frontend-design';
    await POST(saveRequest(id));
    await updateLibraryItem(id, { notes: 'keep' });
    const res = await resolvePost(saveRequest(id));
    expect((await res.json()).item).toMatchObject({ skillId: id, notes: 'keep' });
  });

  it('lists saved items with filters', async () => {
    await POST(saveRequest('anthropics/skills/frontend-design'));
    const res = await libraryGet(new Request('http://x/api/library?status=want&q=design'));
    expect(res.status).toBe(200);
    expect((await res.json()).items).toHaveLength(1);
  });
});
