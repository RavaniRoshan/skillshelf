import { AppShell } from '@/components/AppShell';
import { ContextSizeCard } from '@/components/ContextSizeCard';
import { PageHeader } from '@/components/PageHeader';
import { SettingsPanel } from '@/components/SettingsPanel';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { listCollections, listLibraryItems } from '@/lib/db/queries';
import { signOutAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const [collections, entries] = await Promise.all([listCollections(), listLibraryItems({})]);
  return (
    <AppShell trail={['shelf', 'settings']}>
      <PageHeader label="settings" title="Shelf settings" description="Import, measure, and maintain your library." />
      <ContextSizeCard entries={entries} />
      <Separator />
      <SettingsPanel collections={collections} />
      <Separator />
      <section className="space-y-3">
        <p className="font-mono text-xs text-muted-foreground">account</p>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" size="sm">Sign out</Button>
        </form>
      </section>
    </AppShell>
  );
}
