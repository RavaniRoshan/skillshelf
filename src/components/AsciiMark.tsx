const LINES = [
  '  _   _  ___ _ __ ___   __ _  ___  ___  _   _ ',
  ' | | | |/ _ \\ \'_ ` _ \\ / _` |/ _ \\/ _ \\| | | |',
  ' | |_| |  __/ | | | | | (_| |  __/ (_) | |_| |',
  '  \\__, /\\___|_| |_| |_|\\__, |\\___|\\___/ \\__, |',
  '  |___/                  |___/            |___/ ',
];

export function AsciiMark({ className = '' }: { className?: string }) {
  return (
    <pre
      aria-hidden="true"
      className={`font-display text-[11px] leading-[1.25] tracking-[-1px] text-foreground ${className}`}
    >
      {LINES.join('\n')}
    </pre>
  );
}
