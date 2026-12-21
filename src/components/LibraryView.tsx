'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconDots } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import { ContextMenu, ContextMenuItem, ContextMenuPopup, ContextMenuSeparator, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from '@/components/ui/menu';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipPopup, TooltipTrigger } from '@/components/ui/tooltip';
import { AsciiMark } from '@/components/AsciiMark';
import { MonoId } from '@/components/MonoId';
import { StatusSelect } from '@/components/StatusSelect';
import { toastManager } from '@/components/ui/toast';
import { formatCount, formatDate, formatDateTime } from '@/lib/format';
import { installCommand } from '@/lib/install-command';
import type { LibraryEntry, Status } from '@/lib/library';
import { parseSkillRef } from '@/lib/skill-ref';

const STATUSES = ['want', 'trying', 'active', 'archived'] as const;
const SORTS = [
  { value: 'saved', label: 'Recently saved' },
  { value: 'installs', label: 'Installs' },
  { value: 'stars', label: 'Stars' },
  { value: 'name', label: 'Name' },
] as const;

export function LibraryView({ entries }: { entries: LibraryEntry[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status | 'all'>('all');
  const [sort, setSort] = useState<(typeof SORTS)[number]['value']>('saved');
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === 'Escape' && document.activeElement === inputRef.current) {
        setQuery('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = entries.filter(({ item, facts }) => {
      if (status !== 'all' && item.status !== status) return false;
      if (!q) return true;
      return `${facts.name} ${facts.description ?? ''} ${item.notes} ${item.tags.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
    const value = (entry: LibraryEntry): string | number => {
      if (sort === 'installs') return entry.facts.installs ?? -1;
      if (sort === 'stars') return entry.facts.stars ?? -1;
      if (sort === 'name') return entry.facts.name.toLowerCase();
      return entry.item.savedAt;
    };
    return [...filtered].sort((a, b) => {
      const av = value(a);
      const bv = value(b);
      if (typeof av === 'number' && typeof bv === 'number') return bv - av;
      return String(bv).localeCompare(String(av));
    });
  }, [entries, query, status, sort]);

  async function updateStatus(id: string, next: Status) {
    const response = await fetch(`/api/library/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    if (response.ok) router.refresh();
  }

  async function remove(id: string) {
    const response = await fetch(`/api/library/${id}`, { method: 'DELETE' });
    if (response.ok) {
      toastManager.add({ title: 'Removed from shelf.' });
      router.refresh();
    }
  }

  const actions = (entry: LibraryEntry) => {
    const ref = parseSkillRef(entry.item.skillId);
    const compare = () => router.push(`/compare?ids=${encodeURIComponent(entry.item.skillId)}`);
    const copyId = () => navigator.clipboard.writeText(entry.item.skillId);
    const copyCommand = () => navigator.clipboard.writeText(installCommand(ref, entry.facts.installUrl, 'opencode'));
    const archive = () => updateStatus(entry.item.skillId, 'archived');
    const removeItem = () => remove(entry.item.skillId);
    return {
      context: (
        <>
          <ContextMenuItem onClick={compare}>Compare</ContextMenuItem>
          <ContextMenuItem onClick={copyId}>Copy ID</ContextMenuItem>
          <ContextMenuItem onClick={copyCommand}>Copy install command</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={archive}>Archive</ContextMenuItem>
          <ContextMenuItem variant="destructive" onClick={removeItem}>Delete</ContextMenuItem>
        </>
      ),
      menu: (
        <>
          <MenuItem onClick={compare}>Compare</MenuItem>
          <MenuItem onClick={copyId}>Copy ID</MenuItem>
          <MenuItem onClick={copyCommand}>Copy install command</MenuItem>
          <MenuSeparator />
          <MenuItem onClick={archive}>Archive</MenuItem>
          <MenuItem variant="destructive" onClick={removeItem}>Delete</MenuItem>
        </>
      ),
    };
  };

  if (!entries.length) {
    return (
      <Empty className="border border-border bg-card">
        <EmptyHeader>
          <EmptyMedia>
            <AsciiMark />
          </EmptyMedia>
          <EmptyTitle>Nothing on the shelf yet.</EmptyTitle>
          <EmptyDescription>Save a skill from skills.sh or import a lockfile to begin.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link href="/save" />}>Save a skill</Button>
          <Button variant="outline" render={<Link href="/settings" />}>
            Import lockfile
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="w-full max-w-[420px]">
          <InputGroupInput
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the shelf"
            aria-label="Search the shelf"
          />
          <InputGroupAddon align="inline-end">
            <Kbd>/</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <Select value={status} onValueChange={(next) => setStatus(next as Status | 'all')}>
          <SelectTrigger aria-label="Filter by status" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <Select value={sort} onValueChange={(next) => setSort(next as (typeof SORTS)[number]['value'])}>
          <SelectTrigger aria-label="Sort" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            {SORTS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="h-10">
            <TableHead className="hidden w-10 md:table-cell"><span className="sr-only">Select</span></TableHead>
            <TableHead className="hidden w-8 font-mono text-xs md:table-cell">#</TableHead>
            <TableHead className="w-full">Skill</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Tags</TableHead>
            <TableHead className="hidden text-right md:table-cell">Installs</TableHead>
            <TableHead className="hidden text-right md:table-cell">Stars</TableHead>
            <TableHead className="hidden md:table-cell">Saved</TableHead>
            <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((entry, index) => (
            <TableRow
              key={entry.item.skillId}
              className="h-10 cursor-pointer hover:bg-accent"
              onClick={() => router.push(`/skill/${entry.item.skillId}`)}
            >
              <TableCell className="hidden md:table-cell" onClick={(event) => event.stopPropagation()}>
                <Checkbox
                  aria-label={`Select ${entry.facts.name} for comparison`}
                  checked={checked.includes(entry.item.skillId)}
                  disabled={checked.length >= 4 && !checked.includes(entry.item.skillId)}
                  onCheckedChange={(next) =>
                    setChecked((current) =>
                      next ? [...current, entry.item.skillId] : current.filter((id) => id !== entry.item.skillId),
                    )
                  }
                />
              </TableCell>
              <TableCell className="hidden font-mono text-xs text-muted-foreground tabular-nums md:table-cell" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </TableCell>
              <TableCell className="max-w-0 w-full">
                <ContextMenu>
                  <ContextMenuTrigger render={<span className="block cursor-pointer" />}>
                    <Link
                      href={`/skill/${entry.item.skillId}`}
                      className="block truncate text-sm font-medium hover:text-brand"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {entry.facts.name}
                    </Link>
                    <MonoId id={entry.item.skillId} copyable={false} />
                  </ContextMenuTrigger>
                  <ContextMenuPopup>{actions(entry).context}</ContextMenuPopup>
                </ContextMenu>
              </TableCell>
              <TableCell onClick={(event) => event.stopPropagation()}>
                <StatusSelect
                  value={entry.item.status}
                  onChange={(next) => updateStatus(entry.item.skillId, next)}
                  aria-label={`Status for ${entry.facts.name}`}
                />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <div className="flex gap-1">
                  {entry.item.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" size="sm">{tag}</Badge>
                  ))}
                  {entry.item.tags.length > 3 ? (
                    <Badge variant="outline" size="sm">+{entry.item.tags.length - 3}</Badge>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="hidden text-right font-mono text-xs tabular-nums md:table-cell">
                {formatCount(entry.facts.installs)}
              </TableCell>
              <TableCell className="hidden text-right font-mono text-xs tabular-nums md:table-cell">
                {formatCount(entry.facts.stars)}
              </TableCell>
              <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
                <span className="inline-flex items-center gap-1.5">
                  {formatDate(entry.item.savedAt)}
                  {entry.facts.fetchedFrom && new Date(entry.facts.lastSyncedAt).getTime() < Date.now() - 86_400_000 ? (
                    <Tooltip>
                      <TooltipTrigger render={<span tabIndex={0} className="size-1.5 rounded-full bg-warning-foreground" />} />
                      <TooltipPopup>Stale since {formatDateTime(entry.facts.lastSyncedAt)}</TooltipPopup>
                    </Tooltip>
                  ) : null}
                </span>
              </TableCell>
              <TableCell onClick={(event) => event.stopPropagation()}>
                <Menu>
                  <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
                    <IconDots aria-hidden="true" />
                  </MenuTrigger>
                  <MenuPopup>
                    {actions(entry).menu}
                  </MenuPopup>
                </Menu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {checked.length >= 2 ? (
        <div className="fixed bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-border bg-card px-4 py-2 shadow-lg">
          <span className="font-mono text-xs text-muted-foreground">{checked.length} selected</span>
          <Button
            size="sm"
            onClick={() => router.push(`/compare?ids=${checked.map(encodeURIComponent).join(',')}`)}
          >
            Compare ({checked.length})
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setChecked([])}>Clear</Button>
        </div>
      ) : null}
    </div>
  );
}
