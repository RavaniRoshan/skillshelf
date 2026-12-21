/** Local preview sign-in. Never enabled in production, even if the flag is set. */
export function devLoginEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV !== 'production' && env.DEV_AUTH_BYPASS === '1' && Boolean(env.AUTH_SECRET);
}
