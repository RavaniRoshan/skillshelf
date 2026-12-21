import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { refresh, staleSkillIds } from '@/lib/refresh';

const bodySchema = z.object({ ids: z.array(z.string()).optional() });

export async function POST(request: Request) {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: z.infer<typeof bodySchema> = {};
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  const ids = body.ids ?? (await staleSkillIds());
  return NextResponse.json(await refresh(ids));
}
