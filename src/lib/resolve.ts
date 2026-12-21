import { fetchGithubFacts } from './github';
import type { SkillFacts, SkillRef } from './library';
import { fetchSkillFacts } from './skill-source';

/** Fetch skills.sh facts and enrich them with public GitHub facts. */
export async function resolveFacts(ref: SkillRef): Promise<SkillFacts> {
  const facts = await fetchSkillFacts(ref);
  const github = await fetchGithubFacts(ref);
  return {
    ...facts,
    ...github,
    fetchedFrom: facts.fetchedFrom,
    lastSyncedAt: new Date().toISOString(),
  };
}
