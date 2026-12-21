'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconRefresh } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { toastManager } from '@/components/ui/toast';

export function RefreshButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label="Refresh skill facts"
      loading={loading}
      onClick={async () => {
        setLoading(true);
        try {
          const response = await fetch('/api/refresh', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ ids: [id] }),
          });
          const result = (await response.json()) as { failed: unknown[] };
          toastManager.add({
            title: result.failed.length ? 'Refresh failed. Showing last synced facts.' : 'Refreshed.',
          });
          router.refresh();
        } finally {
          setLoading(false);
        }
      }}
    >
      <IconRefresh aria-hidden="true" />
    </Button>
  );
}
