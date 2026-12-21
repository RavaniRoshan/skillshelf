import type { Status } from '@/lib/library';

const COLORS: Record<Status, string> = {
  want: 'bg-muted-foreground',
  trying: 'bg-warning-foreground',
  active: 'bg-success-foreground',
  archived: 'bg-muted-foreground/60',
};

export function StatusDot({ status }: { status: Status }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-1.5 rounded-full shrink-0 ${COLORS[status]}`}
    />
  );
}
