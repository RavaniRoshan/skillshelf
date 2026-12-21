'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardPanel, CardTitle } from '@/components/ui/card';
import { Dialog, DialogClose, DialogFooter, DialogHeader, DialogPopup, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toastManager } from '@/components/ui/toast';
import { StatusSelect } from '@/components/StatusSelect';
import { formatDate } from '@/lib/format';
import { TagInput } from '@/components/TagInput';
import type { Collection } from '@/lib/db/types';
import type { ItemPatch, LibraryItem, Verdict } from '@/lib/library';

const VERDICTS: (Verdict | null)[] = [null, 'use-again', 'unsure', 'avoid'];

export function DetailPanel({ item, collections }: { item: LibraryItem; collections: Collection[] }) {
  const router = useRouter();
  const [notes, setNotes] = useState(item.notes);
  const [savedNote, setSavedNote] = useState(true);

  async function patch(update: ItemPatch): Promise<boolean> {
    try {
      const response = await fetch(`/api/library/${item.skillId}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(update),
      });
      if (!response.ok) throw new Error('Save failed');
      router.refresh();
      return true;
    } catch {
      toastManager.add({ title: 'Could not save your changes', type: 'error' });
      return false;
    }
  }

  return (
    <Card className="sticky top-16">
      <CardPanel className="space-y-4 p-4">
        <CardTitle>On your shelf</CardTitle>
        <div className="space-y-2">
          <span className="font-mono text-xs text-muted-foreground">status</span>
          <StatusSelect value={item.status} onChange={(status) => patch({ status })} />
        </div>
        <div className="space-y-2">
          <span className="font-mono text-xs text-muted-foreground">verdict</span>
          <Select
            value={item.verdict ?? 'none'}
            onValueChange={(next) => patch({ verdict: next === 'none' ? null : (next as Verdict) })}
          >
            <SelectTrigger aria-label="Verdict" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {VERDICTS.map((verdict) => (
                <SelectItem key={verdict ?? 'none'} value={verdict ?? 'none'}>
                  {verdict ?? 'No verdict'}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-muted-foreground">collection</span>
            <Dialog>
              <DialogTrigger render={<Button variant="link" size="xs" />}>New collection...</DialogTrigger>
              <DialogPopup className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>New collection</DialogTitle>
                </DialogHeader>
                <form
                  className="space-y-4 p-4"
                  action={async (formData) => {
                    const name = String(formData.get('name') ?? '');
                    const response = await fetch('/api/collections', {
                      method: 'POST',
                      headers: { 'content-type': 'application/json' },
                      body: JSON.stringify({ name }),
                    });
                    if (response.ok) {
                      toastManager.add({ title: 'Collection created.' });
                      router.refresh();
                    }
                  }}
                >
                  <Input name="name" placeholder="Collection name" aria-label="Collection name" required />
                  <DialogFooter>
                    <DialogClose render={<Button variant="ghost" size="sm" />}>Cancel</DialogClose>
                    <Button size="sm" type="submit">Create</Button>
                  </DialogFooter>
                </form>
              </DialogPopup>
            </Dialog>
          </div>
          <Select
            value={item.collectionSlug ?? 'none'}
            onValueChange={(next) => patch({ collectionSlug: next === 'none' ? null : next })}
          >
            <SelectTrigger aria-label="Collection" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              <SelectItem value="none">No collection</SelectItem>
              {collections.map((collection) => (
                <SelectItem key={collection.slug} value={collection.slug}>{collection.name}</SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
        <TagInput value={item.tags} onChange={(tags) => patch({ tags })} />
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-muted-foreground">notes</span>
            {savedNote ? <span className="font-mono text-xs text-success-foreground">Saved</span> : null}
          </div>
          <Textarea
            value={notes}
            aria-label="Notes"
            onChange={(event) => {
              setNotes(event.target.value);
              setSavedNote(false);
            }}
            onBlur={async () => {
              setSavedNote(await patch({ notes }));
            }}
          />
        </div>
        <FactDate value={item.savedAt} />
      </CardPanel>
    </Card>
  );
}

function FactDate({ value }: { value: string }) {
  return (
    <p className="font-mono text-xs text-muted-foreground">
      saved {formatDate(value)}
    </p>
  );
}
