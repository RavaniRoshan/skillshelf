import { encode } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import { devLoginEnabled } from '@/lib/dev-auth';

const COOKIE = 'authjs.session-token';

/** Development-only owner session so every page can be reviewed without GitHub OAuth. */
export async function GET(request: Request): Promise<Response> {
  if (!devLoginEnabled()) {
    return new Response('Not found', { status: 404 });
  }

  const url = new URL(request.url);
  const callbackUrl = url.searchParams.get('callbackUrl');
  const destination = new URL(
    callbackUrl?.startsWith('/') ? callbackUrl : '/',
    url.origin,
  );

  const token = await encode({
    secret: process.env.AUTH_SECRET!,
    salt: COOKIE,
    maxAge: 60 * 60 * 8,
    token: {
      sub: 'dev-owner',
      name: 'Preview Owner',
      email: 'preview@localhost',
      login: process.env.ALLOWED_GITHUB_LOGIN ?? 'preview',
    },
  });

  const response = NextResponse.redirect(destination);
  response.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  });
  return response;
}
