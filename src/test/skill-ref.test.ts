import { describe, expect, it } from 'vitest';
import { parseSkillRef } from '@/lib/skill-ref';

describe('parseSkillRef', () => {
  it.each([
    ['https://skills.sh/anthropics/skills/frontend-design', 'anthropics/skills/frontend-design'],
    ['https://www.skills.sh/anthropics/skills/frontend-design/?ref=hn#top', 'anthropics/skills/frontend-design'],
    ['https://skills.sh/anthropics/skills/frontend-design/security/socket', 'anthropics/skills/frontend-design'],
    ['anthropics/skills/frontend-design', 'anthropics/skills/frontend-design'],
    ['https://skills.sh/site/mintlify.com/mintlify', 'mintlify.com/mintlify'],
  ])('parses %s', (input, id) => {
    expect(parseSkillRef(input).id).toBe(id);
  });

  it('marks well-known sources', () => {
    expect(parseSkillRef('https://skills.sh/site/mintlify.com/mintlify')).toMatchObject({
      sourceType: 'well-known',
      source: 'mintlify.com',
      slug: 'mintlify',
      url: 'https://skills.sh/site/mintlify.com/mintlify',
    });
  });

  it.each(['', 'https://example.com/a/b/c', 'https://skills.sh/a/b', 'https://skills.sh/a/b/c/d', 'not a url'])(
    'rejects %s',
    (input) => expect(() => parseSkillRef(input)).toThrow(),
  );
});
