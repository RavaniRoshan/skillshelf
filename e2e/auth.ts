import { encode } from 'next-auth/jwt';
import type { Page } from '@playwright/test';

const COOKIE = 'authjs.session-token';

/** Set a signed owner session cookie so tests skip the GitHub redirect. */
export async function signInAsOwner(page: Page): Promise<void> {
  const token = await encode({
    secret: 'e2e-secret',
    salt: COOKIE,
    maxAge: 60 * 60,
    token: {
      name: 'shiva',
      email: 'shiva@example.com',
      sub: 'owner',
      login: 'shiva',
    },
  });
  await page.context().addCookies([
    {
      name: COOKIE,
      value: token,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
}
