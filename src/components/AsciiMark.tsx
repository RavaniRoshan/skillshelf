const LINES = ['┌────────────────────┐', '│     SKILLSHELF     │', '└────────────────────┘'];

export function AsciiMark({ className = '' }: { className?: string }) {
  return (
    <pre
      aria-hidden="true"
      className={`font-display text-[13px] leading-[1.2] text-foreground ${className}`}
    >
      {LINES.join('\n')}
    </pre>
  );
}
