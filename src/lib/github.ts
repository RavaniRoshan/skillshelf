import type { Audit, SkillFacts, SkillRef } from './library';

/** Read `name` and `description` from a SKILL.md YAML frontmatter block. */
export function parseSkillMd(frontmatter: string): { name: string | null; description: string | null } {
  const lines = frontmatter.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') return { name: null, description: null };
  const result: { name: string | null; description: string | null } = { name: null, description: null };
  for (const line of lines.slice(1)) {
    if (line.trim() === '---') break;
    const match = line.match(/^(name|description):\s*(.*)$/);
    if (match && result[match[1] as 'name' | 'description'] === null) {
      result[match[1] as 'name' | 'description'] = match[2].trim().replace(/^["']|["']$/g, '') || null;
    }
  }
  return result;
}

function headers(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Enrich a GitHub-hosted skill with repository and SKILL.md facts. Never throws. */
export async function fetchGithubFacts(ref: SkillRef): Promise<Partial<SkillFacts>> {
  if (ref.sourceType !== 'github') return {};

  const facts: Partial<SkillFacts> = {};
  const [owner, repo] = ref.source.split('/');
  if (!owner || !repo) return facts;
  const api = `https://api.github.com/repos/${owner}/${repo}`;

  try {
    const repoResponse = await fetch(api, { headers: headers(), cache: 'no-store' });
    if (!repoResponse.ok) return facts;
    const record = (await repoResponse.json()) as Record<string, unknown>;
    facts.stars = typeof record.stargazers_count === 'number' ? record.stargazers_count : null;
    facts.lastCommitAt = typeof record.pushed_at === 'string' ? record.pushed_at : null;
    facts.archived = typeof record.archived === 'boolean' ? record.archived : null;
    const license = record.license as { spdx_id?: string } | null;
    facts.license = license?.spdx_id && license.spdx_id !== 'NOASSERTION' ? license.spdx_id : null;

    for (const path of [`skills/${ref.slug}/SKILL.md`, `${ref.slug}/SKILL.md`]) {
      const response = await fetch(`${api}/contents/${path}`, { headers: headers(), cache: 'no-store' });
      if (response.status === 404) continue;
      if (!response.ok) return facts;
      const file = (await response.json()) as { content?: string };
      if (!file.content) return facts;
      const content = Buffer.from(file.content, 'base64').toString('utf8');
      facts.skillMd = content;
      facts.skillMdBytes = Buffer.byteLength(content, 'utf8');
      const { name, description } = parseSkillMd(content);
      if (name) facts.name = name;
      if (description) facts.description = description;
      facts.audits = [] as Audit[];
      break;
    }
    if (facts.skillMd === undefined) {
      facts.skillMd = null;
      facts.skillMdBytes = null;
    }
  } catch {
    // Enrichment is best-effort: return whatever was fetched so far.
  }
  return facts;
}
