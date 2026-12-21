import type { SkillRef } from './skill-ref';

export type { SkillRef } from './skill-ref';

export type Status = 'want' | 'trying' | 'active' | 'archived';
export type Verdict = 'use-again' | 'unsure' | 'avoid';

export type Audit = {
  provider: string;
  status: 'pass' | 'warn' | 'fail';
  summary: string;
  riskLevel: string | null;
};

export type SkillFacts = {
  id: string;
  sourceType: SkillRef['sourceType'];
  source: string;
  slug: string;
  name: string;
  installs: number | null;
  description: string | null;
  installUrl: string | null;
  repoUrl: string | null;
  stars: number | null;
  lastCommitAt: string | null;
  archived: boolean | null;
  license: string | null;
  skillMd: string | null;
  skillMdBytes: number | null;
  contentHash: string | null;
  isDuplicate: boolean;
  audits: Audit[];
  fetchedFrom: 'api' | 'page' | null;
  lastSyncedAt: string;
};

export type LibraryItem = {
  skillId: string;
  status: Status;
  verdict: Verdict | null;
  notes: string;
  tags: string[];
  collectionSlug: string | null;
  savedAt: string;
};

export type LibraryEntry = { item: LibraryItem; facts: SkillFacts };

export type DuplicateCandidate = {
  skillId: string;
  name: string;
  source: string;
  reason: 'same-slug' | 'same-name';
};

export type SaveInput = {
  skillId: string;
  status?: Status;
  verdict?: Verdict | null;
  notes?: string;
  tags?: string[];
  collectionSlug?: string;
};

export type ItemPatch = {
  status?: Status;
  verdict?: Verdict | null;
  notes?: string;
  tags?: string[];
  collectionSlug?: string | null;
};

export type ListFilters = {
  q?: string;
  status?: Status;
  tag?: string;
  collection?: string;
  sort?: 'saved' | 'installs' | 'stars' | 'name';
};

/** Find saved skills that look like the candidate, excluding the candidate itself. */
export async function findDuplicates(candidate: {
  id: string;
  slug: string;
  name: string;
}): Promise<DuplicateCandidate[]> {
  const { listLibraryItems } = await import('./db/queries');
  const normalize = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const name = normalize(candidate.name);
  const entries = await listLibraryItems({});
  return entries
    .filter(({ item, facts }) => {
      if (item.skillId === candidate.id) return false;
      return facts.slug === candidate.slug || (Boolean(name) && normalize(facts.name) === name);
    })
    .map(({ item, facts }) => ({
      skillId: item.skillId,
      name: facts.name,
      source: facts.source,
      reason: (facts.slug === candidate.slug ? 'same-slug' : 'same-name') as
        | 'same-slug'
        | 'same-name',
    }));
}
