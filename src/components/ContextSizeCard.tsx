import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { formatCount } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Card, CardPanel, CardTitle } from '@/components/ui/card';
import { Progress, ProgressIndicator, ProgressTrack } from '@/components/ui/progress';
import { estimateContextSize } from '@/lib/context-size';
import type { LibraryEntry } from '@/lib/library';

export function ContextSizeCard({ entries }: { entries: LibraryEntry[] }) {
  const active = entries.filter(({ item }) => item.status === 'active');
  const size = estimateContextSize(
    active.map(({ item, facts }) => ({ id: item.skillId, skillMdBytes: facts.skillMdBytes })),
  );
  const largest = Math.max(1, ...active.map(({ facts }) => facts.skillMdBytes ?? 0));

  return (
    <Card>
      <CardPanel className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Context size</CardTitle>
            <p className="mt-1 font-mono text-2xl tabular-nums">{formatCount(size.estimatedTokens)}</p>
            <p className="font-mono text-xs text-muted-foreground">estimated tokens · {formatCount(size.totalBytes)} bytes</p>
          </div>
          <Badge variant={size.complete ? 'success' : 'warning'}>{size.complete ? 'complete' : 'incomplete'}</Badge>
        </div>
        {!size.complete ? (
          <Alert variant="warning">
            <AlertIcon />
            <div>
              <AlertTitle>Content missing for {size.missing.length} skills</AlertTitle>
              <AlertDescription className="font-mono text-xs">{size.missing.join(', ')}</AlertDescription>
            </div>
          </Alert>
        ) : null}
        <div className="space-y-3">
          {active.map(({ item, facts }) => (
            <div key={item.skillId} className="space-y-1">
              <div className="flex justify-between gap-3 font-mono text-xs">
                <span className="truncate">{facts.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {formatCount(facts.skillMdBytes)}
                </span>
              </div>
              <Progress value={facts.skillMdBytes ?? 0} max={largest} className="h-1.5">
                <ProgressTrack><ProgressIndicator /></ProgressTrack>
              </Progress>
            </div>
          ))}
        </div>
      </CardPanel>
    </Card>
  );
}
