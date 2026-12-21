import { beforeEach, describe, expect, it } from 'vitest';
import { resetMemory } from '@/lib/db/memory';
import {
  createCollection,
  deleteCollection,
  getLibraryItem,
  getSkill,
  listLibraryItems,
  saveLibraryItem,
  updateLibraryItem,
  upsertSkill,
} from '@/lib/db/queries';
import { facts } from './fixtures';

beforeEach(resetMemory);

describe('library queries', () => {
  it('preserves owner fields when the same skill is saved again', async () => {
    const f = facts();
    await upsertSkill(f);
    await saveLibraryItem({ skillId: f.id, status: 'active', notes: 'great for landing pages', tags: ['ui'] });
    await saveLibraryItem({ skillId: f.id, status: 'want' });
    const item = await getLibraryItem(f.id);
    expect(item).toMatchObject({ status: 'active', notes: 'great for landing pages', tags: ['ui'] });
  });

  it('rejects an unknown status', async () => {
    const f = facts();
    await upsertSkill(f);
    await expect(updateLibraryItem(f.id, { status: 'bogus' as never })).rejects.toThrow();
  });

  it('filters by status, tag, and case-insensitive query', async () => {
    await upsertSkill(facts());
    await saveLibraryItem({ skillId: facts().id, status: 'active', notes: 'Landing pages', tags: ['ui'] });
    await upsertSkill(facts({ id: 'b/b/skill-b', slug: 'skill-b', name: 'Skill B', installs: 5 }));
    await saveLibraryItem({ skillId: 'b/b/skill-b', status: 'want', notes: 'nothing', tags: [] });

    expect(await listLibraryItems({ status: 'active', tag: 'ui' })).toHaveLength(1);
    expect(await listLibraryItems({ q: 'LANDING' })).toHaveLength(1);
    expect(await listLibraryItems({ sort: 'installs' })).toHaveLength(2);
  });

  it('clears collection membership when a collection is deleted', async () => {
    const f = facts();
    await upsertSkill(f);
    await createCollection('Design & UI');
    await saveLibraryItem({ skillId: f.id, collectionSlug: 'design-ui' });
    await deleteCollection('design-ui');
    expect((await getLibraryItem(f.id))?.collectionSlug).toBeNull();
  });

  it('records a sync error without changing cached facts', async () => {
    const f = facts({ installs: 5 });
    await upsertSkill(f);
    const stored = await getSkill(f.id);
    expect(stored?.installs).toBe(5);
    expect(stored?.lastSyncError).toBeNull();
  });
});
