import Link from 'next/link';
import { formatCount } from '@/lib/format';
import { AppShell } from '@/components/AppShell';
import { LibraryView } from '@/components/LibraryView';
import { RefreshStaleButton } from '@/components/RefreshStaleButton';
import { Button } from '@/components/ui/button';
import { estimateContextSize } from '@/lib/context-size';
import { listLibraryItems } from '@/lib/db/queries';
import { isStale } from '@/lib/refresh';

export const dynamic = 'force-dynamic';

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const params = await searchParams;
  const entries = await listLibraryItems(params.collection ? { collection: params.collection } : {});
  const active = entries.filter(({ item }) => item.status === 'active');
  const context = estimateContextSize(
    active.map(({ item, facts }) => ({ id: item.skillId, skillMdBytes: facts.skillMdBytes })),
  );
  const stale = entries.filter(({ facts }) => isStale(facts)).length;

  const stats = [
    { label: 'skills', value: entries.length },
    { label: 'active', value: active.length },
    { label: 'context tokens', value: formatCount(context.estimatedTokens) },
    { label: 'stale', value: stale },
  ];

  return (
    <AppShell
      trail={['shelf', 'library']}
      action={
        <Button size="sm" render={<Link href="/save" />}>
          Save skill
        </Button>
      }
    >
      <div className="border-y border-border">
        <div className="grid grid-cols-2 divide-x divide-y divide-border md:flex md:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.label} className="flex min-w-0 flex-col gap-1 px-4 py-3 md:min-w-[160px] md:first:pl-0">
              <span className="font-mono text-xs text-muted-foreground">{stat.label}</span>
              <span className="font-mono text-lg tabular-nums">{stat.value}</span>
            </div>
          ))}
          <div className="col-span-2 flex items-center justify-end px-2 py-2 md:ml-auto md:col-span-1 md:py-0">
            <RefreshStaleButton />
          </div>
        </div>
      </div>
      <LibraryView entries={entries} />
    </AppShell>
  );
}
