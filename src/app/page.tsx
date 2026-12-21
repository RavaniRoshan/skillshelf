import Link from 'next/link';
import { IconArrowRight, IconBrandGithub } from '@tabler/icons-react';
import { AsciiMark } from '@/components/AsciiMark';
import { DecodeText } from '@/components/DecodeText';
import { Button } from '@/components/ui/button';
import { Card, CardPanel } from '@/components/ui/card';
import { auth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const HEADLINE = 'A shelf for the skills you keep.';

const ROWS = [
  { name: 'frontend-design', source: 'anthropics/skills', status: 'active', tokens: '2,348', dot: 'bg-success-foreground' },
  { name: 'web-design-guidelines', source: 'vercel-labs/agent-skills', status: 'trying', tokens: '1,102', dot: 'bg-warning-foreground' },
  { name: 'code-review', source: 'mintlify.com', status: 'want', tokens: '—', dot: 'bg-muted-foreground' },
];

export default async function LandingPage() {
  const session = await auth();
  const enter = session ? '/library' : '/sign-in';

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_32%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[8%] top-[38%] h-80 w-[480px] bg-[radial-gradient(closest-side,rgb(0_144_255/0.09),transparent)] blur-sm"
      />
      <div className="relative mx-auto flex w-full max-w-[880px] flex-1 flex-col px-6 py-6 md:py-10">
        <header className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <AsciiMark />
          <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
            v1 · personal shelf<span aria-hidden="true" className="ml-0.5 inline-block h-3 w-1.5 translate-y-px animate-blink bg-brand" />
          </span>
        </header>

        <section className="flex flex-1 flex-col justify-center gap-8 py-12 md:py-16">
          <div className="space-y-4">
            <h1 aria-label={HEADLINE} className="max-w-[18ch] text-balance font-heading text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
              <span aria-hidden="true"><DecodeText text={HEADLINE} /></span>
              <span aria-hidden="true" className="ml-1.5 inline-block h-[0.82em] w-[0.5em] translate-y-[2%] animate-blink bg-brand" />
            </h1>
            <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground">
              skills.sh publishes agent skills. SkillShelf remembers the ones worth returning to: tagged,
              annotated, compared, and measured against your context budget.
            </p>
          </div>

          <Card className="max-w-[560px]">
            <CardPanel className="p-0">
              <div className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-xs text-muted-foreground">
                <span>shelf.receipt</span>
                <span>no. 001</span>
              </div>
              <div className="divide-y divide-border">
                {ROWS.map((row) => (
                  <div key={row.name} className="group flex items-baseline gap-2 px-4 py-2.5 font-mono text-xs">
                    <span aria-hidden="true" className={`size-1.5 shrink-0 self-center rounded-full ${row.dot}`} />
                    <span className="truncate text-foreground">{row.name}</span>
                    <span className="hidden truncate text-muted-foreground sm:inline">{row.source}</span>
                    <span className="mx-1 hidden flex-1 border-b border-dashed border-border transition-colors group-hover:border-[#4a4a4a] sm:block" aria-hidden="true" />
                    <span className="ml-auto text-muted-foreground">{row.status}</span>
                    <span className="w-16 text-right tabular-nums text-muted-foreground transition-colors group-hover:text-foreground">{row.tokens}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed border-border" />
              <div className="flex items-center justify-between px-4 py-2.5 font-mono text-xs text-muted-foreground">
                <span>context</span>
                <span className="tabular-nums text-foreground">2,867 tokens</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 pb-3 pt-1 font-mono text-[10px] text-muted-foreground">
                <span aria-hidden="true" className="-tracking-[2px] text-sm leading-none text-[#d8d8d8]">▌▐▐▌▌▐▐▐▌▐▌▌▐▌▐▐▌▌▐▐▌▐▌▌▐▐▌▌▐</span>
                <span className="truncate">skills.sh · one owner, one shelf</span>
              </div>
            </CardPanel>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <Button render={<Link href={enter} />}>
              {session ? 'Open the shelf' : 'Sign in to open the shelf'}
              <IconArrowRight aria-hidden="true" />
            </Button>
            <Button variant="outline" render={<Link href="/sign-in" />}>
              <IconBrandGithub aria-hidden="true" />
              GitHub
            </Button>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 font-mono text-xs text-muted-foreground">
          <span>skills.sh companion · save, tag, compare, measure</span>
          <span>one owner, one shelf</span>
        </footer>
      </div>
    </main>
  );
}
