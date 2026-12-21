import type { Audit, SkillFacts, SkillRef } from './library';
import { getSkill } from './skills-sh-api';
import { fetchSkillPage } from './skills-sh-page';

function baseFacts(ref: SkillRef): SkillFacts {
  return {
    id: ref.id,
    sourceType: ref.sourceType,
    source: ref.source,
    slug: ref.slug,
    name: ref.slug,
    installs: null,
    description: null,
    installUrl: null,
    repoUrl: null,
    stars: null,
    lastCommitAt: null,
    archived: null,
    license: null,
    skillMd: null,
    skillMdBytes: null,
    contentHash: null,
    isDuplicate: false,
    audits: [] as Audit[],
    fetchedFrom: null,
    lastSyncedAt: new Date().toISOString(),
  };
}

/** Fetch one skill's public facts, preferring the API and falling back to the page. */
export async function fetchSkillFacts(ref: SkillRef): Promise<SkillFacts> {
  try {
    const record = await getSkill(ref.id);
    const value = (key: string): string | number | null => {
      const raw = record[key] ?? record[key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)];
      return typeof raw === 'string' || typeof raw === 'number' ? raw : null;
    };
    return {
      ...baseFacts(ref),
      name: String(value('name') ?? ref.slug),
      installs: typeof value('installs') === 'number' ? (value('installs') as number) : null,
      stars: typeof value('stars') === 'number' ? (value('stars') as number) : null,
      description: value('description') as string | null,
      repoUrl: value('repoUrl') as string | null,
      installUrl: value('installUrl') as string | null,
      lastCommitAt: value('lastCommitAt') as string | null,
      audits: Array.isArray(record.audits) ? (record.audits as Audit[]) : [],
      fetchedFrom: 'api',
      lastSyncedAt: new Date().toISOString(),
    };
  } catch {
    const page = await fetchSkillPage(ref);
    return {
      ...baseFacts(ref),
      ...page,
      name: page.name ?? ref.slug,
      fetchedFrom: 'page',
      lastSyncedAt: new Date().toISOString(),
    };
  }
}
