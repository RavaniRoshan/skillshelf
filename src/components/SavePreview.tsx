'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconLink } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Card, CardPanel } from '@/components/ui/card';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { toastManager } from '@/components/ui/toast';
import { FactRow } from '@/components/FactRow';
import { InfoBanner } from '@/components/InfoBanner';
import { PageHeader } from '@/components/PageHeader';
import { formatCount, formatDate } from '@/lib/format';
import type { DuplicateCandidate, SkillFacts, Status } from '@/lib/library';

const STATUSES: Status[] = ['want', 'trying', 'active', 'archived'];

export function SavePreview({ initialInput = '' }: { initialInput?: string }) {
  const router = useRouter();
  const [input, setInput] = useState(initialInput);
  const [facts, setFacts] = useState<SkillFacts | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);
  const [status, setStatus] = useState<Status>('want');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolvedInput, setResolvedInput] = useState<string | null>(null);
  const autoResolved = useRef(false);

  const resolve = useCallback(async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setError(null);
    setResolvedInput(value);
    try {
      const response = await fetch('/api/skills/resolve', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input: value }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Could not resolve skill');
      setFacts(body.facts);
      setDuplicates(body.duplicates ?? []);
    } catch (cause) {
      setFacts(null);
      setError(cause instanceof Error ? cause.message : 'Could not resolve skill');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialInput && !autoResolved.current) {
      autoResolved.current = true;
      void resolve(initialInput);
    }
  }, [initialInput, resolve]);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch('/api/library', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input: resolvedInput ?? input, status }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Could not save skill');
      toastManager.add({ title: response.status === 200 ? 'Already on your shelf - facts refreshed' : 'Saved to shelf.' });
      router.push(`/skill/${body.item.skillId}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save skill');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[640px] space-y-6">
      <PageHeader label="save" title="Add to shelf" description="Resolve a skills.sh page, then keep it for later." />
      <Card>
        <CardPanel className="space-y-4 p-4">
          <InputGroup>
            <InputGroupAddon>
              <IconLink aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && resolve(input)}
              placeholder="skills.sh URL or skill ID"
              aria-label="Skill URL or ID"
            />
            <InputGroupButton loading={loading} onClick={() => resolve(input)}>
              Resolve
            </InputGroupButton>
          </InputGroup>
          {error ? (
            <p role="alert" className="text-xs font-medium text-error-foreground">
              {error}
            </p>
          ) : null}
          {facts ? (
            <div className="space-y-4 border-t border-border pt-4">
              <FactRow label="Name" value={facts.name} />
              <FactRow label="Skill ID" value={facts.id} />
              <FactRow label="Installs" value={(facts.installs === null ? null : formatCount(facts.installs))} unknown={facts.installs === null} />
              <FactRow label="Stars" value={(facts.stars === null ? null : formatCount(facts.stars))} unknown={facts.stars === null} />
              <FactRow label="Description" value={facts.description} unknown={!facts.description} />
              <FactRow label="First seen" value={facts.lastCommitAt ? formatDate(facts.lastCommitAt) : null} unknown={!facts.lastCommitAt} />
              {duplicates.length ? (
                <InfoBanner
                  title="This looks familiar"
                  action={<Button variant="outline" size="sm" render={<a href={`/compare?ids=${encodeURIComponent(facts.id)},${duplicates.map((d) => encodeURIComponent(d.skillId)).join(',')}`} />}>Compare instead</Button>}
                >
                  {duplicates.map((duplicate) => duplicate.name).join(', ')} already on your shelf.
                </InfoBanner>
              ) : null}
              <div className="space-y-2">
                <span className="font-mono text-xs text-muted-foreground">status</span>
                <ToggleGroup
                  multiple={false}
                  value={[status]}
                  onValueChange={(next) => next[0] && setStatus(next[0] as Status)}
                >
                  {STATUSES.map((item) => (
                    <ToggleGroupItem key={item} value={item} size="sm">
                      {item}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
              <Button loading={saving} onClick={save} className="w-full">
                Save to library
              </Button>
            </div>
          ) : null}
        </CardPanel>
      </Card>
    </div>
  );
}
