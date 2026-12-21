import { getSkill, listLibraryItems, setSyncError, upsertSkill } from './db/queries';
import { resolveFacts } from './resolve';
import { parseSkillRef } from './skill-ref';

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
      await upsertSkill(fresh);
      await setSyncError(id, null);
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
