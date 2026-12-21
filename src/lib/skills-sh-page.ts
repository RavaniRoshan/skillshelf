import type { SkillRef } from './skill-ref';

export type PageFacts = {
  name: string | null;
  installs: number | null;
  stars: number | null;
  description: string | null;
  repoUrl: string | null;
  installUrl: string | null;
  lastCommitAt: string | null;
};

function parseCount(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.replace(/,/g, '').match(/^([\d.]+)\s*([KMB])?$/i);
  if (!match) return null;
  const scale = { K: 1_000, M: 1_000_000, B: 1_000_000_000 } as const;
  const factor = match[2] ? scale[match[2].toUpperCase() as keyof typeof scale] : 1;
  return Math.round(Number(match[1]) * factor);
}

function labelledCount(text: string, pattern: RegExp): number | null {
  const match = text.match(pattern);
  return parseCount(match?.[1]);
}

/** Parse the public skills.sh HTML. Every missing value stays null. */
export function parseSkillPage(html: string): PageFacts {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const name = html.match(/<h1[^>]*>([^<]+)<\/h1>/i)?.[1]?.trim() ?? null;
  const description =
    html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1]?.trim() ?? null;
  const repoUrl = html.match(/href="(https:\/\/github\.com\/[^"?#]+)"/i)?.[1] ?? null;
  const firstSeen = text.match(/First Seen\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i)?.[1];
  const parsedDate = firstSeen ? new Date(firstSeen) : null;

  return {
    name,
    installs: labelledCount(text, /Installs\s*([\d.,]+\s*[KMB]?)/i),
    stars: labelledCount(text, /GitHub Stars\s*([\d.,]+\s*[KMB]?)/i),
    description,
    repoUrl,
    installUrl: repoUrl,
    lastCommitAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null,
  };
}

/** Fetch and parse the public page; used when the authenticated API is unavailable. */
export async function fetchSkillPage(ref: SkillRef): Promise<PageFacts> {
  const response = await fetch(ref.url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`skills.sh page returned ${response.status}`);
  return parseSkillPage(await response.text());
}
