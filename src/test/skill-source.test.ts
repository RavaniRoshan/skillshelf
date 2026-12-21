import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getSkill } from '@/lib/skills-sh-api';
import { fetchSkillFacts } from '@/lib/skill-source';
import { githubRef } from './fixtures';

vi.mock('@/lib/skills-sh-api');

const page = `<h1>frontend-design</h1><div>Installs 1.3M</div><div>GitHub Stars 210.2K</div>`;

describe('fetchSkillFacts', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(page, { status: 200, headers: { 'content-type': 'text/html' } })),
    );
  });

  it('falls back to page parsing when the API is unavailable', async () => {
    vi.mocked(getSkill).mockRejectedValue(new Error('401'));
    const facts = await fetchSkillFacts(githubRef);
    expect(facts.fetchedFrom).toBe('page');
    expect(facts.installs).toBe(1_300_000);
  });
});
