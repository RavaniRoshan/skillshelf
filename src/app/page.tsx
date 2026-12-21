import { AppShell } from '@/components/AppShell';
import { LibraryView } from '@/components/LibraryView';
import { RefreshStaleButton } from '@/components/RefreshStaleButton';
import { Button } from '@/components/ui/button';
import { estimateContextSize } from '@/lib/context-size';
import { listLibraryItems } from '@/lib/db/queries';
import { isStale } from '@/lib/refresh';
import Link from 'next/link';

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
    { label: 'context tokens', value: context.estimatedTokens.toLocaleString() },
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
      <div className="flex flex-wrap divide-x divide-border border-y border-border">
        {stats.map((stat) => (
          <div key={stat.label} className="flex min-w-[160px] flex-col gap-1 px-4 py-3 first:pl-0">
            <span className="font-mono text-xs text-muted-foreground">{stat.label}</span>
            <span className="font-mono text-lg tabular-nums">{stat.value}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center px-2">
          <RefreshStaleButton />
        </div>
      </div>
      <LibraryView entries={entries} />
    </AppShell>
  );
}
