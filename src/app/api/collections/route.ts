import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { createCollection, listCollections } from '@/lib/db/queries';

const bodySchema = z.object({ name: z.string().min(1), color: z.string().nullable().optional() });

export async function GET(_request: Request) {
  void _request;
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ collections: await listCollections() });
}

export async function POST(request: Request) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  try {
    const collection = await createCollection(body.name, body.color ?? null);
    return NextResponse.json({ collection }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    return NextResponse.json(
      { error: message.includes('already exists') ? 'Collection already exists' : 'Invalid collection' },
      { status: message.includes('already exists') ? 409 : 400 },
    );
  }
}
