import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { getLibraryItem, listLibraryItems, saveLibraryItem, upsertSkill } from '@/lib/db/queries';
import { findDuplicates } from '@/lib/library';
import { resolveFacts } from '@/lib/resolve';
import { InvalidSkillRefError, parseSkillRef } from '@/lib/skill-ref';

const bodySchema = z.object({
  input: z.string().min(1),
  status: z.enum(['want', 'trying', 'active', 'archived']).optional(),
  collectionSlug: z.string().nullable().optional(),
});

const filtersSchema = z.object({
  q: z.string().optional(),
  status: z.enum(['want', 'trying', 'active', 'archived']).optional(),
  tag: z.string().optional(),
  collection: z.string().optional(),
  sort: z.enum(['saved', 'installs', 'stars', 'name']).optional(),
});

export async function GET(request: Request) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = filtersSchema.safeParse(params);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid filters' }, { status: 400 });
  return NextResponse.json({ items: await listLibraryItems(parsed.data) });
}

export async function POST(request: Request) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  let ref;
  try {
    ref = parseSkillRef(body.input);
  } catch (error) {
    if (error instanceof InvalidSkillRefError) {
      return NextResponse.json({ error: 'Invalid skill reference' }, { status: 400 });
    }
    throw error;
  }

  let facts;
  try {
    facts = await resolveFacts(ref);
  } catch (error) {
    return NextResponse.json(
      { error: 'Upstream unavailable', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 502 },
    );
  }

  const existing = await getLibraryItem(ref.id);
  await upsertSkill(facts);
  const item = await saveLibraryItem({
    skillId: ref.id,
    status: body.status,
    collectionSlug: body.collectionSlug ?? undefined,
  });
  return NextResponse.json(
    { item, facts, duplicates: await findDuplicates(facts) },
    { status: existing ? 200 : 201 },
  );
}
