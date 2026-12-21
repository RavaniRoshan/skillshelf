export function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="space-y-1">
      <p className="font-mono text-xs tracking-[0.02em] text-muted-foreground">{title}</p>
      {description ? <p className="text-[13px] text-muted-foreground">{description}</p> : null}
    </div>
  );
}
