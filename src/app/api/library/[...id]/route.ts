import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { deleteLibraryItem, listCollections, updateLibraryItem } from '@/lib/db/queries';

type Context = { params: Promise<{ id: string[] }> };

const patchSchema = z.object({
  status: z.enum(['want', 'trying', 'active', 'archived']).optional(),
  verdict: z.enum(['use-again', 'unsure', 'avoid']).nullable().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  collectionSlug: z.string().nullable().optional(),
});

export async function PATCH(request: Request, { params }: Context) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const skillId = (await params).id.join('/');

  let patch: z.infer<typeof patchSchema>;
  try {
    patch = patchSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
  }
  if (patch.collectionSlug) {
    const known = await listCollections();
    if (!known.some((collection) => collection.slug === patch.collectionSlug)) {
      return NextResponse.json({ error: 'Unknown collection' }, { status: 400 });
    }
  }
  try {
    const item = await updateLibraryItem(skillId, patch);
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: 'Skill not found on shelf' }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await deleteLibraryItem((await params).id.join('/'));
  return new NextResponse(null, { status: 204 });
}
