'use client';

import { IconCopy } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { toastManager } from '@/components/ui/toast';

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          toastManager.add({ title: 'Copied.' });
        } catch {
          toastManager.add({ title: 'Could not copy', type: 'error' });
        }
      }}
    >
      <IconCopy aria-hidden="true" />
    </Button>
  );
}
