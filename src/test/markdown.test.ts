import { describe, expect, it } from 'vitest';
import { stripFrontmatter } from '@/lib/markdown';

describe('stripFrontmatter', () => {
  it('removes a leading YAML block', () => {
    expect(stripFrontmatter('---\nname: x\ndescription: y\n---\n# Body\n')).toBe('# Body\n');
  });

  it('keeps content without frontmatter', () => {
    expect(stripFrontmatter('# Title\n\ntext')).toBe('# Title\n\ntext');
  });

  it('keeps a horizontal rule that is not frontmatter', () => {
    expect(stripFrontmatter('# Title\n\n---\n\nmore')).toBe('# Title\n\n---\n\nmore');
  });

  it('handles empty input', () => {
    expect(stripFrontmatter('')).toBe('');
  });
});
