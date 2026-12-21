// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SkillMarkdown } from '@/components/SkillMarkdown';

afterEach(cleanup);

describe('SkillMarkdown', () => {
  it('renders formatted markdown without the frontmatter', () => {
    render(
      <SkillMarkdown
        content={'---\nname: demo\ndescription: shown nowhere\n---\n# Hello\n\nSome **bold** text\n\n- one\n- two'}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeTruthy();
    expect(screen.queryByText(/name: demo/)).toBeNull();
    expect(screen.queryByText(/description: shown nowhere/)).toBeNull();
    expect(screen.getByText('bold')).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders GFM tables and links safely', () => {
    render(
      <SkillMarkdown
        content={'| a | b |\n| - | - |\n| 1 | 2 |\n\n[site](https://example.com)'}
      />,
    );
    expect(screen.getAllByRole('cell')).toHaveLength(2);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    const link = screen.getByRole('link', { name: 'site' });
    expect(link.getAttribute('href')).toBe('https://example.com');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('does not render raw HTML', () => {
    render(<SkillMarkdown content={'before <script>alert(1)</script> after'} />);
    expect(document.querySelector('script')).toBeNull();
  });
});
