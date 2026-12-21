import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { deleteCollection, updateCollection } from '@/lib/db/queries';

type Context = { params: Promise<{ slug: string }> };

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  color: z.string().nullable().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(request: Request, { params }: Context) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { slug } = await params;
  let patch: z.infer<typeof patchSchema>;
  try {
    patch = patchSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
  }
  try {
    return NextResponse.json({ collection: await updateCollection(slug, patch) });
  } catch {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await deleteCollection((await params).slug);
  return new NextResponse(null, { status: 204 });
}
