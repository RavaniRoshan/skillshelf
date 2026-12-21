'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconTrash } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { toastManager } from '@/components/ui/toast';
import { CopyButton } from '@/components/CopyButton';
import { SectionHeading } from '@/components/SectionHeading';
import type { Collection } from '@/lib/db/types';

type ImportResult = { imported: number; updated: number; skipped: { key: string; reason: string }[] };

export function SettingsPanel({ collections }: { collections: Collection[] }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [appUrl, setAppUrl] = useState('');
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function importLockfile() {
    setLoading(true);
    try {
      const response = await fetch('/api/lockfile/import', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Import failed');
      setResult(body);
      toastManager.add({ title: `Imported ${body.imported} skills. ${body.skipped.length} skipped.` });
      router.refresh();
    } catch (error) {
      toastManager.add({ title: error instanceof Error ? error.message : 'Import failed' });
    } finally {
      setLoading(false);
    }
  }

  async function rename(collection: Collection, name: string) {
    await fetch(`/api/collections/${collection.slug}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    router.refresh();
  }

  async function remove(slug: string) {
    await fetch(`/api/collections/${slug}`, { method: 'DELETE' });
    toastManager.add({ title: 'Collection deleted.' });
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <SectionHeading title="lockfile" description="Import skills-lock.json v2 from your agent setup." />
        <div
          className="space-y-3 rounded-xl border border-dashed border-border bg-card p-4"
          onDragOver={(event) => event.preventDefault()}
          onDrop={async (event) => {
            event.preventDefault();
            const file = event.dataTransfer.files[0];
            if (file) setText(await file.text());
          }}
        >
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste skills-lock.json or drop the file here"
            aria-label="Lockfile contents"
            className="min-h-32 font-mono text-xs"
          />
          <Button loading={loading} onClick={importLockfile} disabled={!text.trim()}>
            Import
          </Button>
        </div>
        {result ? (
          <div className="space-y-3 text-[13px]">
            <p className="font-mono text-xs">
              imported {result.imported} · updated {result.updated} · skipped {result.skipped.length}
            </p>
            {result.skipped.length ? (
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Key</TableHead><TableHead>Reason</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {result.skipped.map((item) => (
                    <TableRow key={item.key}>
                      <TableCell className="font-mono text-xs">{item.key}</TableCell>
                      <TableCell className="text-muted-foreground">{item.reason}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : null}
          </div>
        ) : null}
      </section>

      <Separator />

      <section className="space-y-4">
        <SectionHeading title="collections" description="Group skills by project or task." />
        {collections.length ? (
          <div className="space-y-2">
            {collections.map((collection) => (
              <div key={collection.slug} className="flex items-center gap-3">
                <span className="size-2 rounded-full bg-brand" style={collection.color ? { backgroundColor: collection.color } : undefined} />
                <Input
                  defaultValue={collection.name}
                  aria-label={`Rename ${collection.name}`}
                  className="h-8 max-w-xs"
                  onBlur={(event) => {
                    if (event.target.value !== collection.name) void rename(collection, event.target.value);
                  }}
                />
                <AlertDialog>
                  <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Delete ${collection.name}`} />}>
                    <IconTrash aria-hidden="true" />
                  </AlertDialogTrigger>
                  <AlertDialogPopup>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {collection.name}?</AlertDialogTitle>
                      <AlertDialogDescription>Skills in this collection stay on your shelf.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogClose render={<Button variant="ghost" size="sm" />}>Cancel</AlertDialogClose>
                      <Button variant="destructive" size="sm" onClick={() => remove(collection.slug)}>Delete</Button>
                    </AlertDialogFooter>
                  </AlertDialogPopup>
                </AlertDialog>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] text-muted-foreground">No collections yet.</p>
        )}
      </section>

      <Separator />

      <section className="space-y-3">
        <SectionHeading title="extension" description="Save a skill from any skills.sh page in one right-click." />
        <ol className="list-inside list-decimal space-y-1 text-[13px] text-muted-foreground">
          <li>Load the unpacked extension from the <span className="font-mono text-xs">extension/</span> folder.</li>
          <li>Set <span className="font-mono text-xs">APP_URL</span> in the extension options.</li>
          <li>Right-click a skills.sh page and choose “Save to SkillShelf”.</li>
        </ol>
        <div className="flex items-center gap-2">
          <Input
            value={appUrl}
            onChange={(event) => setAppUrl(event.target.value)}
            placeholder={origin || 'https://your-shelf.example'}
            aria-label="App URL"
            className="max-w-sm font-mono text-xs"
          />
          <CopyButton value={appUrl || origin} />
        </div>
      </section>
    </div>
  );
}
