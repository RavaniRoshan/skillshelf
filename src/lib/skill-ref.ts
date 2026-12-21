export type SkillRef = {
  sourceType: 'github' | 'well-known';
  source: string;
  slug: string;
  id: string;
  url: string;
};

export class InvalidSkillRefError extends Error {
  constructor(input: string) {
    super(`Not a skills.sh skill reference: ${input}`);
    this.name = 'InvalidSkillRefError';
  }
}

function pathSegments(input: string): string[] {
  const raw = input.trim();
  if (!raw || /\s/.test(raw)) throw new InvalidSkillRefError(input);

  let path: string;
  if (/^https?:\/\//i.test(raw)) {
    const url = new URL(raw);
    if (!['skills.sh', 'www.skills.sh'].includes(url.hostname.toLowerCase())) {
      throw new InvalidSkillRefError(input);
    }
    path = url.pathname;
  } else {
    if (raw.includes('://') || raw.startsWith('/')) throw new InvalidSkillRefError(input);
    path = `/${raw}`;
  }

  path = path.split(/[?#]/)[0].replace(/\/+$/, '');
  const parts = path.split('/').filter(Boolean);
  const security = parts.indexOf('security');
  if (security > 0) parts.length = security;
  return parts;
}

/** Parse a skills.sh URL or canonical ID into a stable reference. */
export function parseSkillRef(input: string): SkillRef {
  const parts = pathSegments(input);

  if (parts[0] === 'site') {
    if (parts.length !== 3 || !parts[1].includes('.')) throw new InvalidSkillRefError(input);
    const source = parts[1];
    const slug = parts[2];
    return {
      sourceType: 'well-known',
      source,
      slug,
      id: `${source}/${slug}`,
      url: `https://skills.sh/site/${source}/${slug}`,
    };
  }

  if (parts.length === 3) {
    const source = `${parts[0]}/${parts[1]}`;
    const slug = parts[2];
    return {
      sourceType: 'github',
      source,
      slug,
      id: `${source}/${slug}`,
      url: `https://skills.sh/${source}/${slug}`,
    };
  }

  if (parts.length === 2 && parts[0].includes('.')) {
    const [source, slug] = parts;
    return {
      sourceType: 'well-known',
      source,
      slug,
      id: `${source}/${slug}`,
      url: `https://skills.sh/site/${source}/${slug}`,
    };
  }

  throw new InvalidSkillRefError(input);
}
