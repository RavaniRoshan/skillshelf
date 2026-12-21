import { getVercelOidcToken } from '@vercel/oidc';

export type SkillApiRecord = Record<string, unknown>;

async function bearer(): Promise<string | null> {
  try {
    const token = await getVercelOidcToken();
    if (token) return token;
  } catch {
    // No OIDC context outside Vercel; fall through to the explicit variable.
  }
  return process.env.VERCEL_OIDC_TOKEN ?? null;
}

/** Read one skill from the documented skills.sh API. Throws when unauthenticated. */
export async function getSkill(id: string): Promise<SkillApiRecord> {
  const token = await bearer();
  if (!token) throw new Error('No skills.sh API token available');

  const path = id.split('/').map(encodeURIComponent).join('/');
  const response = await fetch(`https://skills.sh/api/v1/skills/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`skills.sh API returned ${response.status}`);
  return (await response.json()) as SkillApiRecord;
}
