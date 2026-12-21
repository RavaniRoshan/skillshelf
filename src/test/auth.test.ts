import { afterEach, describe, expect, it } from 'vitest';

const original = process.env.ALLOWED_GITHUB_LOGIN;
afterEach(() => {
  if (original === undefined) delete process.env.ALLOWED_GITHUB_LOGIN;
  else process.env.ALLOWED_GITHUB_LOGIN = original;
});

describe('isAllowedLogin', () => {
  it('allows only the configured GitHub login', async () => {
    process.env.ALLOWED_GITHUB_LOGIN = 'shiva';
    const { isAllowedLogin } = await import('@/lib/allowed-login');
    expect(isAllowedLogin('shiva')).toBe(true);
    expect(isAllowedLogin('SHIVA')).toBe(true);
    expect(isAllowedLogin('someone-else')).toBe(false);
    expect(isAllowedLogin(undefined)).toBe(false);
  });
});
