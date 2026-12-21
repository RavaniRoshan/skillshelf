import { describe, expect, it } from 'vitest';
import { estimateContextSize } from '@/lib/context-size';

describe('estimateContextSize', () => {
  it('estimates tokens as bytes divided by four', () => {
    expect(
      estimateContextSize([
        { id: 'a', skillMdBytes: 4000 },
        { id: 'b', skillMdBytes: 2000 },
      ]),
    ).toEqual({ totalBytes: 6000, estimatedTokens: 1500, complete: true, missing: [] });
  });

  it('marks the estimate incomplete when a skill has no content', () => {
    expect(
      estimateContextSize([
        { id: 'a', skillMdBytes: 4000 },
        { id: 'b', skillMdBytes: null },
      ]),
    ).toMatchObject({ complete: false, missing: ['b'], totalBytes: 4000 });
  });

  it('returns an empty complete estimate for an empty shelf', () => {
    expect(estimateContextSize([])).toEqual({ totalBytes: 0, estimatedTokens: 0, complete: true, missing: [] });
  });
});
