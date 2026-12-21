import { Tooltip, TooltipPopup, TooltipTrigger } from '@/components/ui/tooltip';

export function FactRow({
  label,
  value,
  unknown = false,
  note = 'not published',
}: {
  label: string;
  value: React.ReactNode;
  unknown?: boolean;
  note?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-border py-2 last:border-b-0">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      {unknown ? (
        <Tooltip>
          <TooltipTrigger render={<span tabIndex={0} className="font-mono text-xs text-muted-foreground" />}>
            —
          </TooltipTrigger>
          <TooltipPopup>{note}</TooltipPopup>
        </Tooltip>
      ) : (
        <span className="min-w-0 truncate text-right font-mono text-xs tabular-nums text-foreground">
          {value}
        </span>
      )}
    </div>
  );
}
