import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { getSkill, saveLibraryItem, setSyncError, upsertSkill } from '@/lib/db/queries';
import type { SkillFacts } from '@/lib/library';
import { parseLockfile } from '@/lib/lockfile';
import { resolveFacts } from '@/lib/resolve';
import { parseSkillRef } from '@/lib/skill-ref';

const bodySchema = z.object({ text: z.string().min(1) });

export async function POST(request: Request) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  let parsed: ReturnType<typeof parseLockfile>;
  try {
    parsed = parseLockfile(body.text);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid lockfile' },
      { status: 400 },
    );
  }

  let imported = 0;
  let updated = 0;
  const skipped = parsed.skipped;

  for (const entry of parsed.entries) {
    let ref;
    try {
      ref = parseSkillRef(entry.id);
    } catch {
      skipped.push({ key: entry.name, reason: 'invalid skill id' });
      continue;
    }

    const existed = Boolean(await getSkill(ref.id));
    if (!existed) {
      const minimal: SkillFacts = {
        id: ref.id,
        sourceType: ref.sourceType,
        source: ref.source,
        slug: ref.slug,
        name: entry.name,
        installs: null,
        description: null,
        installUrl: null,
        repoUrl: null,
        stars: null,
        lastCommitAt: null,
        archived: null,
        license: null,
        skillMd: null,
        skillMdBytes: null,
        contentHash: entry.contentHash,
        isDuplicate: false,
        audits: [],
        fetchedFrom: null,
        lastSyncedAt: new Date().toISOString(),
      };
      await upsertSkill(minimal);
      imported += 1;
    } else {
      updated += 1;
    }
    await saveLibraryItem({ skillId: ref.id, status: 'active' });

    try {
      const fresh = await resolveFacts(ref);
      await upsertSkill({ ...fresh, contentHash: entry.contentHash ?? fresh.contentHash });
      await setSyncError(ref.id, null);
    } catch (error) {
      await setSyncError(ref.id, error instanceof Error ? error.message : 'Refresh failed');
    }
  }

  return NextResponse.json({ imported, updated, skipped });
}
