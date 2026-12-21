import { describe, expect, it } from 'vitest';
import { memoryStore } from '@/lib/db/memory';

describe('memoryStore', () => {
  it('is available in development and test', () => {
    expect(memoryStore({ NODE_ENV: 'development' } as NodeJS.ProcessEnv)).toBeDefined();
  });

  it('refuses to run in production without DATABASE_URL', () => {
    expect(() => memoryStore({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)).toThrow(/DATABASE_URL/);
  });

  it('can be explicitly allowed in production for tests and demos', () => {
    expect(
      memoryStore({ NODE_ENV: 'production', ALLOW_MEMORY_STORE: '1' } as NodeJS.ProcessEnv),
    ).toBeDefined();
  });

  it('does not throw in production when a database is configured', () => {
    expect(
      memoryStore({ NODE_ENV: 'production', DATABASE_URL: 'postgres://x' } as NodeJS.ProcessEnv),
    ).toBeDefined();
  });
});
