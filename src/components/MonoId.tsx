import { CopyButton } from '@/components/CopyButton';

export function MonoId({ id, copyable = true }: { id: string; copyable?: boolean }) {
  const parts = id.split('/');
  const slug = parts.pop() ?? id;
  const source = parts.join('/');
  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-1 overflow-hidden font-mono text-xs">
      {source ? <span className="truncate text-muted-foreground">{source}/</span> : null}
      <span className="truncate text-foreground">{slug}</span>
      {copyable ? <CopyButton value={id} label={`Copy ${id}`} /> : null}
    </span>
  );
}
