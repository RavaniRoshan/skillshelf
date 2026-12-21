import { describe, expect, it } from 'vitest';
import { parseSkillPage } from '@/lib/skills-sh-page';

const html = `<h1>frontend-design</h1><div>Installs 1.3M</div><div>GitHub Stars 210.2K</div><div>First Seen Jan 19, 2026</div><a href="https://github.com/anthropics/skills">anthropics/skills</a>`;

describe('parseSkillPage', () => {
  it('extracts counts from a public skill page', () => {
    expect(parseSkillPage(html)).toMatchObject({
      name: 'frontend-design',
      installs: 1_300_000,
      stars: 210_200,
    });
  });

  it('returns null when a count is absent', () => {
    expect(parseSkillPage('<h1>x</h1>').installs).toBeNull();
  });
});
