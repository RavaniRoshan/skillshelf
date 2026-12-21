import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { getLibraryItem } from '@/lib/db/queries';
import { findDuplicates } from '@/lib/library';
import { resolveFacts } from '@/lib/resolve';
import { InvalidSkillRefError, parseSkillRef } from '@/lib/skill-ref';

const bodySchema = z.object({ input: z.string().min(1) });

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

  try {
    const facts = await resolveFacts(ref);
    return NextResponse.json({
      facts,
      item: await getLibraryItem(ref.id),
      duplicates: await findDuplicates(facts),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Upstream unavailable', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 502 },
    );
  }
}
