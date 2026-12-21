import { describe, expect, it } from 'vitest';
import { fetchGithubFacts, parseSkillMd } from '@/lib/github';
import { githubRef, mockGithub, wellKnownRef } from './fixtures';

describe('parseSkillMd', () => {
  it('extracts name and description from SKILL.md frontmatter', () => {
    expect(parseSkillMd('---\nname: frontend-design\ndescription: Distinctive UI\n---\n# Body')).toEqual({
      name: 'frontend-design',
      description: 'Distinctive UI',
    });
  });
});

describe('fetchGithubFacts', () => {
  it('returns empty facts for well-known sources', async () => {
    await expect(fetchGithubFacts(wellKnownRef)).resolves.toEqual({});
  });

  it('maps a missing SKILL.md to null content, not an error', async () => {
    mockGithub({ repo: { stars: 10 }, skillMdStatus: 404 });
    await expect(fetchGithubFacts(githubRef)).resolves.toMatchObject({
      skillMd: null,
      skillMdBytes: null,
    });
  });

  it('reads repo metadata and skill content', async () => {
    mockGithub({ repo: { stargazers_count: 42 }, skillMd: '---\nname: frontend-design\n---\nBody' });
    await expect(fetchGithubFacts(githubRef)).resolves.toMatchObject({
      stars: 42,
      license: 'MIT',
      skillMd: '---\nname: frontend-design\n---\nBody',
      skillMdBytes: Buffer.byteLength('---\nname: frontend-design\n---\nBody'),
    });
  });
});
