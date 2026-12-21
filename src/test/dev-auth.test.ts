import { describe, expect, it } from 'vitest';
import { devLoginEnabled } from '@/lib/dev-auth';

describe('devLoginEnabled', () => {
  it('is off by default', () => {
    expect(devLoginEnabled({ NODE_ENV: 'development' } as NodeJS.ProcessEnv)).toBe(false);
  });

  it('requires the bypass flag and a secret', () => {
    expect(
      devLoginEnabled({ NODE_ENV: 'development', DEV_AUTH_BYPASS: '1' } as NodeJS.ProcessEnv),
    ).toBe(false);
    expect(
      devLoginEnabled({ NODE_ENV: 'development', DEV_AUTH_BYPASS: '1', AUTH_SECRET: 'x' } as NodeJS.ProcessEnv),
    ).toBe(true);
  });

  it('never enables in production', () => {
    expect(
      devLoginEnabled({ NODE_ENV: 'production', DEV_AUTH_BYPASS: '1', AUTH_SECRET: 'x' } as NodeJS.ProcessEnv),
    ).toBe(false);
  });
});
