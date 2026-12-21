const LINES = [
  ' _  _ ___ _  _ ___ _   _ ',
  '| || |_ _| \\| |/ __| | | |',
  '| __ || || .` | (__| |_| |',
  '|_||_|___|_|\\_|\\___|\\___/',
];

export function AsciiMark({ className = '' }: { className?: string }) {
  return (
    <pre
      aria-hidden="true"
      className={`font-display text-xs leading-[1.25] tracking-[-0.5px] text-foreground ${className}`}
    >
      {LINES.join('\n')}
    </pre>
  );
}
