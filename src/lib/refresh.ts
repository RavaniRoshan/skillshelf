import { getSkill, listLibraryItems, setSyncError, upsertSkill } from './db/queries';
import type { SkillFacts } from './library';
import { resolveFacts } from './resolve';
import { parseSkillRef } from './skill-ref';

const CACHED_FIELDS = [
  'description', 'installUrl', 'repoUrl', 'stars', 'lastCommitAt', 'archived', 'license',
  'skillMd', 'skillMdBytes', 'installs',
] as const;

/** Keep previously published values when an upstream source returns no data. */
export function mergeFacts(fresh: SkillFacts, cached: SkillFacts): { facts: SkillFacts; preserved: boolean } {
  let preserved = false;
  const merged = { ...fresh };
  for (const field of CACHED_FIELDS) {
    if (merged[field] === null && cached[field] !== null && cached[field] !== undefined) {
      // @ts-expect-error -- each field is writeable with the cached value of the same type
      merged[field] = cached[field];
      preserved = true;
    }
  }
  return { facts: merged, preserved };
}

const DAY = 24 * 60 * 60 * 1000;

export function isStale(facts: { lastSyncedAt: string }, now = new Date()): boolean {
  const synced = new Date(facts.lastSyncedAt).getTime();
  return Number.isNaN(synced) || now.getTime() - synced > DAY;
}

export async function refresh(
  ids: string[],
): Promise<{ refreshed: number; failed: { id: string; error: string }[] }> {
  let refreshed = 0;
  const failed: { id: string; error: string }[] = [];

  for (const id of ids) {
    const stored = await getSkill(id);
    if (!stored) {
      failed.push({ id, error: 'Skill is not cached' });
      continue;
    }
    try {
      const ref = parseSkillRef(id);
      const fresh = await resolveFacts(ref);
      const { facts, preserved } = mergeFacts(fresh, stored);
      await upsertSkill(facts);
      await setSyncError(id, preserved ? 'Partial upstream data; showing cached values.' : null);
      refreshed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      await setSyncError(id, message);
      failed.push({ id, error: message });
    }
  }
  return { refreshed, failed };
}

export async function staleSkillIds(): Promise<string[]> {
  const entries = await listLibraryItems({});
  return entries.filter(({ facts }) => isStale(facts)).map(({ item }) => item.skillId);
}
