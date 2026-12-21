import { describe, expect, it } from 'vitest';
import { formatCount, formatDate, formatDateTime } from '@/lib/format';

describe('formatCount', () => {
  it('groups digits the same way everywhere', () => {
    expect(formatCount(1006985)).toBe('1,006,985');
    expect(formatCount(0)).toBe('0');
  });

  it('renders missing values as a dash', () => {
    expect(formatCount(null)).toBe('—');
    expect(formatCount(undefined)).toBe('—');
  });
});

describe('formatDate', () => {
  it('formats a date identically everywhere', () => {
    expect(formatDate('2026-12-21T13:35:09.668Z')).toBe('2026-12-21');
  });

  it('pads single-digit months and days', () => {
    expect(formatDate('2026-01-05T00:00:00.000Z')).toBe('2026-01-05');
  });

  it('returns a dash for invalid input', () => {
    expect(formatDate('not a date')).toBe('—');
  });
});

describe('formatDateTime', () => {
  it('includes the UTC time', () => {
    expect(formatDateTime('2026-12-21T13:35:09.668Z')).toBe('2026-12-21 13:35 UTC');
  });
});
