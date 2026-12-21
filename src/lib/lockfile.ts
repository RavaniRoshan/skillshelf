export type LockfileEntry = {
  name: string;
  id: string;
  skillPath: string | null;
  contentHash: string | null;
  commit: string | null;
};

export type SkippedEntry = { key: string; reason: string };

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/** Parse a `skills-lock.json` v2 file. Invalid entries are reported, not fatal. */
export function parseLockfile(content: string): { entries: LockfileEntry[]; skipped: SkippedEntry[] } {
  let data: { version?: unknown; skills?: unknown };
  try {
    data = JSON.parse(content) as typeof data;
  } catch {
    throw new Error('Invalid lockfile JSON');
  }
  if (data?.version !== 2 || typeof data.skills !== 'object' || data.skills === null) {
    throw new Error('Only skills-lock.json v2 is supported');
  }

  const entries: LockfileEntry[] = [];
  const skipped: SkippedEntry[] = [];
  for (const [key, raw] of Object.entries(data.skills as Record<string, unknown>)) {
    const entry = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const sourceType = text(entry.sourceType);
    if (sourceType === 'local' || sourceType === 'download' || !sourceType) {
      skipped.push({ key, reason: sourceType ? 'unsupported source type' : 'missing source type' });
      continue;
    }

    const source = text(entry.source);
    const skillPath = text(entry.skillPath);
    const name = text(entry.name) ?? key;
    if (!source) {
      skipped.push({ key, reason: 'missing source' });
      continue;
    }
    if (sourceType === 'github' && !source.includes('/')) {
      skipped.push({ key, reason: 'invalid github source' });
      continue;
    }
    if (sourceType === 'well-known' && !source.includes('.')) {
      skipped.push({ key, reason: 'invalid well-known source' });
      continue;
    }
    if (sourceType !== 'github' && sourceType !== 'well-known') {
      skipped.push({ key, reason: 'unsupported source type' });
      continue;
    }

    const slug = skillPath ? skillPath.split('/').filter(Boolean).at(-2) ?? name : name;
    if (!slug) {
      skipped.push({ key, reason: 'missing skill name' });
      continue;
    }

    entries.push({
      name,
      id: `${source}/${slug}`,
      skillPath,
      contentHash: text(entry.computedHash) ?? text(entry.computed_hash) ?? text(entry.hash),
      commit: text(entry.commit),
    });
  }
  return { entries, skipped };
}
