import { describe, expect, it } from 'vitest';
import { installCommand } from '@/lib/install-command';
import { githubRef, wellKnownRef } from './fixtures';

describe('installCommand', () => {
  it('builds an OpenCode command', () => {
    expect(installCommand(githubRef, 'https://github.com/anthropics/skills', 'opencode')).toBe(
      'npx skills add https://github.com/anthropics/skills --skill frontend-design -g -a opencode',
    );
  });

  it('builds a generic command', () => {
    expect(installCommand(githubRef, 'https://github.com/anthropics/skills', 'generic')).toBe(
      'npx skills add https://github.com/anthropics/skills --skill frontend-design',
    );
  });

  it('uses the skill URL when no repository is published', () => {
    expect(installCommand(wellKnownRef, null, 'generic')).toBe(
      `npx skills add ${wellKnownRef.url} --skill mintlify`,
    );
  });
});
