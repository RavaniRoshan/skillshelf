'use client';

import { useState } from 'react';
import { formatCount } from '@/lib/format';
import { useRouter } from 'next/navigation';
import { IconPlus, IconX } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toastManager } from '@/components/ui/toast';
import { StatusDot } from '@/components/StatusDot';
import { installCommand } from '@/lib/install-command';
import type { LibraryItem, SkillFacts, Status } from '@/lib/library';
import type { SkillRef } from '@/lib/skill-ref';
import { parseSkillRef } from '@/lib/skill-ref';

export type CompareColumn = { facts: SkillFacts; item: LibraryItem | null; ref: SkillRef };

type Row = { group: string; label: string; value: (column: CompareColumn) => string | null };

const ROWS: Row[] = [
  { group: 'Identity', label: 'name', value: (c) => c.facts.name },
  { group: 'Identity', label: 'id', value: (c) => c.facts.id },
  { group: 'Identity', label: 'source', value: (c) => c.facts.source },
  { group: 'Traction', label: 'installs', value: (c) => (c.facts.installs === null ? null : formatCount(c.facts.installs)) },
  { group: 'Traction', label: 'stars', value: (c) => (c.facts.stars === null ? null : formatCount(c.facts.stars)) },
  { group: 'Health', label: 'archived', value: (c) => (c.facts.archived === null ? null : String(c.facts.archived)) },
  { group: 'Health', label: 'last commit', value: (c) => c.facts.lastCommitAt?.slice(0, 10) ?? null },
  { group: 'Health', label: 'license', value: (c) => c.facts.license },
  { group: 'Your shelf', label: 'status', value: (c) => c.item?.status ?? null },
  { group: 'Your shelf', label: 'verdict', value: (c) => c.item?.verdict ?? null },
  { group: 'Your shelf', label: 'tags', value: (c) => c.item?.tags.join(', ') || null },
  { group: 'Context', label: 'bytes', value: (c) => (c.facts.skillMdBytes === null ? null : formatCount(c.facts.skillMdBytes)) },
  { group: 'Context', label: 'tokens', value: (c) => (c.facts.skillMdBytes === null ? null : String(Math.round(c.facts.skillMdBytes / 4))) },
  { group: 'Install', label: 'command', value: (c) => installCommand(c.ref, c.facts.installUrl, 'opencode') },
];

export function CompareTable({ initial }: { initial: CompareColumn[] }) {
  const router = useRouter();
  const [columns, setColumns] = useState(initial);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  async function addColumn() {
    if (!input.trim() || columns.length >= 4) return;
    setLoading(true);
    try {
      const response = await fetch('/api/skills/resolve', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Could not resolve skill');
      const facts = body.facts as SkillFacts;
      const ref = parseSkillRef(facts.id);
      setColumns((current) => [...current, { facts, item: (body.item ?? null) as LibraryItem | null, ref }]);
      setInput('');
    } catch (error) {
      toastManager.add({ title: error instanceof Error ? error.message : 'Could not resolve skill' });
    } finally {
      setLoading(false);
    }
  }

  async function save(column: CompareColumn) {
    const response = await fetch('/api/library', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: column.ref.url }),
    });
    if (response.ok) {
      toastManager.add({ title: 'Saved to shelf.' });
      router.refresh();
    }
  }

  const differs = (row: Row) => {
    const values = columns.map(row.value);
    return new Set(values).size > 1;
  };

  const empty = (
    <Empty className="border border-border bg-card">
      <EmptyHeader>
        <EmptyTitle>Compare needs two skills.</EmptyTitle>
        <EmptyDescription>Pick skills from the library or paste a skills.sh URL below.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => router.push('/library')}>Back to library</Button>
      </EmptyContent>
    </Empty>
  );

  let lastGroup = '';
  return (
    <div className="space-y-4">
      <InputGroup className="max-w-[520px]">
        <InputGroupAddon>
          <IconPlus aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && addColumn()}
          placeholder="Add a skill URL or ID"
          aria-label="Add skill to comparison"
          disabled={columns.length >= 4}
        />
        <InputGroupButton loading={loading} onClick={addColumn} disabled={columns.length >= 4}>
          Add
        </InputGroupButton>
      </InputGroup>

      {columns.length < 2 ? empty : (
      <Table variant="card">
        <TableHeader>
          <TableRow>
            <TableHead className="w-40 font-mono text-xs">fact</TableHead>
            {columns.map((column) => (
              <TableHead key={column.facts.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <span className="block truncate text-sm font-medium">{column.facts.name}</span>
                    <span className="block truncate font-mono text-xs text-muted-foreground">{column.facts.source}</span>
                    <div className="flex items-center gap-2">
                      {column.item ? (
                        <Badge size="sm" variant="secondary" className="gap-1">
                          <StatusDot status={column.item.status as Status} />
                          {column.item.status}
                        </Badge>
                      ) : (
                        <Badge size="sm" variant="outline">Unsaved</Badge>
                      )}
                      {!column.item ? (
                        <Button size="xs" onClick={() => save(column)}>Save</Button>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${column.facts.name}`}
                    onClick={() => setColumns((current) => current.filter((c) => c.facts.id !== column.facts.id))}
                  >
                    <IconX aria-hidden="true" />
                  </Button>
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((row) => {
            const showGroup = row.group !== lastGroup;
            lastGroup = row.group;
            const changed = differs(row);
            return (
              <TableRow key={`${row.group}-${row.label}`}>
                <TableCell className="align-top">
                  {showGroup ? (
                    <span className="font-mono text-xs uppercase text-muted-foreground">{row.group}</span>
                  ) : null}
                  <span className="block font-mono text-xs text-muted-foreground">{row.label}</span>
                </TableCell>
                {columns.map((column) => (
                  <TableCell
                    key={column.facts.id}
                    className={`align-top font-mono text-xs ${changed ? 'border-l-2 border-brand bg-brand/5' : ''}`}
                  >
                    {row.value(column) ?? <span className="text-muted-foreground">—</span>}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      )}
    </div>
  );
}
