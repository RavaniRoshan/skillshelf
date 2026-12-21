import { AppShell } from '@/components/AppShell';
import { CompareTable, type CompareColumn } from '@/components/CompareTable';
import { PageHeader } from '@/components/PageHeader';
import { getLibraryItem, getSkill } from '@/lib/db/queries';
import { resolveFacts } from '@/lib/resolve';
import { parseSkillRef } from '@/lib/skill-ref';

export const dynamic = 'force-dynamic';

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const params = await searchParams;
  const ids = (params.ids ?? '').split(',').filter(Boolean).slice(0, 4);
  const columns: CompareColumn[] = [];

  for (const id of ids) {
    let ref;
    try {
      ref = parseSkillRef(id);
    } catch {
      continue;
    }
    const stored = await getSkill(ref.id);
    if (stored) {
      columns.push({ facts: stored, item: await getLibraryItem(ref.id), ref });
    } else {
      try {
        columns.push({ facts: await resolveFacts(ref), item: null, ref });
      } catch {
        // A skill that cannot be resolved is skipped rather than breaking the page.
      }
    }
  }

  return (
    <AppShell trail={['shelf', 'compare']}>
      <PageHeader label="compare" title="Side by side" description="Up to four skills, fact by fact." />
      <CompareTable initial={columns} />
    </AppShell>
  );
}
