'use client';

/* eslint-disable @next/next/no-img-element -- skill images come from arbitrary hosts */

import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { stripFrontmatter } from '@/lib/markdown';

const components: Components = {
  h1: ({ children }) => (
    <h1 className="mt-6 mb-3 border-b border-border pb-2 text-xl font-semibold tracking-tight first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-3 border-b border-border pb-1.5 text-lg font-semibold tracking-tight first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => <h3 className="mt-5 mb-2 text-base font-semibold first:mt-0">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-4 mb-2 text-sm font-semibold first:mt-0">{children}</h4>,
  h5: ({ children }) => <h5 className="mt-3 mb-1 text-sm font-semibold first:mt-0">{children}</h5>,
  h6: ({ children }) => <h6 className="mt-3 mb-1 text-xs font-semibold first:mt-0">{children}</h6>,
  p: ({ children }) => <p className="my-3 text-sm leading-relaxed text-foreground/90">{children}</p>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="text-brand underline underline-offset-4 hover:text-brand-soft"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-5 text-sm">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-5 text-sm">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-2 border-border pl-4 text-sm text-muted-foreground italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-6 border-border" />,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  del: ({ children }) => <del className="text-muted-foreground line-through">{children}</del>,
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-lg border border-border bg-muted p-3 text-xs leading-relaxed">
      {children}
    </pre>
  ),
  code: ({ className, children }) =>
    className?.includes('language-') ? (
      <code className="font-mono">{children}</code>
    ) : (
      <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-xs">{children}</code>
    ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-border bg-muted px-2 py-1 text-left font-medium">{children}</th>
  ),
  td: ({ children }) => <td className="border border-border px-2 py-1 align-top">{children}</td>,
  input: (props) => <input {...props} className="mr-1.5 size-3.5 align-middle accent-[var(--brand)]" />,
  img: ({ src, alt }) => (
    <img
      src={typeof src === 'string' ? src : undefined}
      alt={alt ?? ''}
      loading="lazy"
      className="my-3 max-w-full rounded-md border border-border"
    />
  ),
};

/** Render a SKILL.md file as formatted markdown. Raw HTML is never rendered. */
export function SkillMarkdown({ content }: { content: string }) {
  return (
    <div className="min-w-0 text-sm text-foreground">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {stripFrontmatter(content)}
      </ReactMarkdown>
    </div>
  );
}
