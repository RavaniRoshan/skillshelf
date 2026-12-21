'use client';

import { useState } from 'react';
import { IconX } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export function TagInput({
  value,
  onChange,
  label = 'Tags',
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  label?: string;
}) {
  const [draft, setDraft] = useState('');

  function add() {
    const tag = draft.trim().toLowerCase();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setDraft('');
  }

  return (
    <div className="space-y-2">
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {value.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1">
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onChange(value.filter((item) => item !== tag))}
            >
              <IconX className="size-3" aria-hidden="true" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        aria-label="Add tag"
        value={draft}
        placeholder="Add a tag and press Enter"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            add();
          }
        }}
        onBlur={add}
      />
    </div>
  );
}
