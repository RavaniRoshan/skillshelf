/** One allowed account. Read on every call so configuration changes are immediate. */
export function isAllowedLogin(login: string | undefined): boolean {
  const allowed = process.env.ALLOWED_GITHUB_LOGIN?.trim().toLowerCase();
  return Boolean(allowed && login && login.toLowerCase() === allowed);
}
