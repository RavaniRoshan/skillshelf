import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { estimateContextSize } from '@/lib/context-size';
import { listLibraryItems } from '@/lib/db/queries';

export async function GET() {
  if (!(await auth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const entries = await listLibraryItems({ status: 'active' });
  return NextResponse.json({
    ...estimateContextSize(entries.map(({ item, facts }) => ({ id: item.skillId, skillMdBytes: facts.skillMdBytes }))),
    skills: entries.length,
  });
}
