import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth } from '@/lib/auth';
import { getLibraryItem, saveLibraryItem, upsertSkill } from '@/lib/db/queries';
import { resetMemory } from '@/lib/db/memory';
import { GET, POST } from '@/app/api/collections/route';
import { DELETE as DELETE_SLUG, PATCH } from '@/app/api/collections/[slug]/route';
import { facts } from './fixtures';

vi.mock('@/lib/auth', () => ({ auth: vi.fn(async () => ({ user: { name: 'shiva' } })) }));

const id = 'anthropics/skills/frontend-design';

beforeEach(() => {
  resetMemory();
  vi.mocked(auth).mockResolvedValue({ user: { name: 'shiva' } } as never);
});

const request = (body: unknown) =>
  new Request('http://x/api/collections', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('collections API', () => {
  it('creates a collection with a slug derived from its name', async () => {
    const res = await POST(request({ name: 'Design & UI' }));
    expect(res.status).toBe(201);
    expect((await res.json()).collection).toMatchObject({ slug: 'design-ui', name: 'Design & UI' });
  });

  it('returns 409 for a duplicate slug', async () => {
    await POST(request({ name: 'Design & UI' }));
    const res = await POST(request({ name: 'design ui' }));
    expect(res.status).toBe(409);
  });

  it('renames a collection', async () => {
    await POST(request({ name: 'Design & UI' }));
    const res = await PATCH(
      new Request('http://x/api/collections/design-ui', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Design' }),
      }),
      { params: Promise.resolve({ slug: 'design-ui' }) },
    );
    expect(res.status).toBe(200);
    expect((await res.json()).collection.name).toBe('Design');
  });

  it('deleting a collection keeps its items and clears their collection', async () => {
    await upsertSkill(facts());
    await POST(request({ name: 'Design & UI' }));
    await saveLibraryItem({ skillId: id, collectionSlug: 'design-ui' });
    const res = await DELETE_SLUG(
      new Request('http://x/api/collections/design-ui', { method: 'DELETE' }),
      { params: Promise.resolve({ slug: 'design-ui' }) },
    );
    expect(res.status).toBe(204);
    expect((await getLibraryItem(id))?.collectionSlug).toBeNull();
  });

  it('returns 401 without a session', async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    const res = await POST(request({ name: 'X' }));
    expect(res.status).toBe(401);
  });

  it('lists collections', async () => {
    await POST(request({ name: 'Design & UI' }));
    const res = await GET(new Request('http://x/api/collections'));
    expect((await res.json()).collections).toMatchObject([{ slug: 'design-ui' }]);
  });
});
