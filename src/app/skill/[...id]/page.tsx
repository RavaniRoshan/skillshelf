import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IconChevronDown, IconExternalLink } from '@tabler/icons-react';
import { AppShell } from '@/components/AppShell';
import { CopyButton } from '@/components/CopyButton';
import { DetailPanel } from '@/components/DetailPanel';
import { FactRow } from '@/components/FactRow';
import { InfoBanner } from '@/components/InfoBanner';
import { MonoId } from '@/components/MonoId';
import { RefreshButton } from '@/components/RefreshButton';
import { SkillMarkdown } from '@/components/SkillMarkdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardPanel, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@/components/ui/collapsible';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Link as UiLink } from '@/components/ui/link';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs';
import { getLibraryItem, getSkill, listCollections, setSyncError, upsertSkill } from '@/lib/db/queries';
import { estimateContextSize } from '@/lib/context-size';
import { installCommand } from '@/lib/install-command';
import { formatCount, formatDateTime } from '@/lib/format';
import type { SkillFacts } from '@/lib/library';
import { isStale } from '@/lib/refresh';
import { resolveFacts } from '@/lib/resolve';
import { parseSkillRef } from '@/lib/skill-ref';

export const dynamic = 'force-dynamic';

export default async function SkillDetailPage({ params }: { params: Promise<{ id: string[] }> }) {
  const skillId = (await params).id.join('/');
  let ref;
  try {
    ref = parseSkillRef(skillId);
  } catch {
    notFound();
  }

  const [item, stored, collections] = await Promise.all([
    getLibraryItem(skillId),
    getSkill(skillId),
    listCollections(),
  ]);

  let facts: SkillFacts | null = stored;
  let warning: string | null = stored?.lastSyncError ?? null;
  if (facts && isStale(facts)) {
    try {
      const fresh = await resolveFacts(ref);
      await upsertSkill(fresh);
      await setSyncError(skillId, null);
      facts = fresh;
      warning = null;
    } catch (error) {
      warning = 'Could not reach skills.sh. Showing the last synced facts.';
      await setSyncError(skillId, error instanceof Error ? error.message : 'Refresh failed');
    }
  }
  if (!facts) {
    try {
      facts = await resolveFacts(ref);
    } catch {
      notFound();
    }
  }

  const latest = await getSkill(skillId);
  if (latest?.lastSyncError && !warning) warning = latest.lastSyncError;
  const context = estimateContextSize([{ id: facts.id, skillMdBytes: facts.skillMdBytes }]);
  const commands = {
    opencode: installCommand(ref, facts.installUrl, 'opencode'),
    generic: installCommand(ref, facts.installUrl, 'generic'),
  };

  return (
    <AppShell trail={['shelf', facts.name]} action={<RefreshButton id={skillId} />}>
      {warning ? (
        <InfoBanner variant="warning" title="Facts may be out of date">
          {warning} Last synced {formatDateTime(facts.lastSyncedAt)}.
        </InfoBanner>
      ) : null}
      {!item ? (
        <InfoBanner
          title="Not on your shelf"
          action={<Button size="sm" render={<Link href={`/save?url=${encodeURIComponent(ref.url)}`} />}>Save skill</Button>}
        >
          Facts shown here are a live preview.
        </InfoBanner>
      ) : null}

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{facts.name}</h1>
          <MonoId id={facts.id} />
          <UiLink href={ref.url} variant="secondary" size="xs">
            skills.sh <IconExternalLink aria-hidden="true" className="size-3" />
          </UiLink>
          {facts.repoUrl ? (
            <UiLink href={facts.repoUrl} variant="secondary" size="xs">
              repository <IconExternalLink aria-hidden="true" className="size-3" />
            </UiLink>
          ) : null}
        </div>
        {facts.description ? <p className="text-[13px] text-muted-foreground">{facts.description}</p> : null}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardPanel className="space-y-3 p-4">
              <CardTitle>Install</CardTitle>
              <Tabs defaultValue="opencode">
                <TabsList>
                  <TabsTab value="opencode">OpenCode</TabsTab>
                  <TabsTab value="generic">Generic</TabsTab>
                </TabsList>
                {(['opencode', 'generic'] as const).map((agent) => (
                  <TabsPanel key={agent} value={agent} className="pt-3">
                    <InputGroup>
                      <InputGroupInput readOnly value={commands[agent]} className="font-mono text-xs" aria-label={`${agent} install command`} />
                      <InputGroupAddon align="inline-end">
                        <CopyButton value={commands[agent]} label="Copy install command" />
                      </InputGroupAddon>
                    </InputGroup>
                  </TabsPanel>
                ))}
              </Tabs>
            </CardPanel>
          </Card>

          <Card>
            <CardPanel className="space-y-3 p-4">
              <CardTitle>SKILL.md</CardTitle>
              <div className="flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
                <span>{facts.skillMd?.split('\n').length ?? 0} lines</span>
                <span>{facts.skillMdBytes ?? 0} bytes</span>
                <span>{formatCount(context.estimatedTokens)} tokens</span>
              </div>
              {facts.skillMd ? (
                <ScrollArea className="max-h-[480px] rounded-lg border border-border bg-card px-4">
                  <SkillMarkdown content={facts.skillMd} />
                </ScrollArea>
              ) : (
                <InfoBanner variant="warning" title="SKILL.md is unavailable">
                  The context estimate is incomplete for this skill.
                </InfoBanner>
              )}
            </CardPanel>
          </Card>

          <Card>
            <CardPanel className="space-y-3 p-4">
              <CardTitle>Audits</CardTitle>
              {facts.audits.length ? (
                <div className="divide-y divide-border">
                  {facts.audits.map((audit) => (
                    <div key={audit.provider} className="flex flex-wrap items-center gap-3 py-2">
                      <span className="text-sm">{audit.provider}</span>
                      <Badge variant={audit.status === 'pass' ? 'success' : audit.status === 'warn' ? 'warning' : 'error'}>
                        {audit.status}
                      </Badge>
                      <span className="text-[13px] text-muted-foreground">{audit.summary}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-muted-foreground">No audits published.</p>
              )}
            </CardPanel>
          </Card>

          <Collapsible>
            <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
              Raw facts <IconChevronDown aria-hidden="true" />
            </CollapsibleTrigger>
            <CollapsiblePanel className="space-y-1 pt-2">
              <FactRow label="Source" value={facts.source} />
              <FactRow label="Installs" value={(facts.installs === null ? null : formatCount(facts.installs))} unknown={facts.installs === null} />
              <FactRow label="Stars" value={(facts.stars === null ? null : formatCount(facts.stars))} unknown={facts.stars === null} />
              <FactRow label="License" value={facts.license} unknown={!facts.license} />
              <FactRow label="Archived" value={facts.archived === null ? null : String(facts.archived)} unknown={facts.archived === null} />
              <FactRow label="Fetched from" value={facts.fetchedFrom ?? 'unavailable'} />
            </CollapsiblePanel>
          </Collapsible>
        </div>

        {item ? <DetailPanel item={item} collections={collections} /> : null}
      </div>
    </AppShell>
  );
}
