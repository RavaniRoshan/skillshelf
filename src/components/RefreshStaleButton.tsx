'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconRefresh } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { toastManager } from '@/components/ui/toast';

export function RefreshStaleButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Button
      variant="outline"
      size="sm"
      loading={loading}
      onClick={async () => {
        setLoading(true);
        try {
          const response = await fetch('/api/refresh', { method: 'POST', body: '{}' });
          if (!response.ok) throw new Error('Refresh failed');
          const result = (await response.json()) as { refreshed: number; failed: unknown[] };
          toastManager.add({
            title: `Refreshed ${result.refreshed} skills. ${result.failed.length} failed.`,
          });
          router.refresh();
        } catch {
          toastManager.add({ title: 'Could not refresh skills', type: 'error' });
        } finally {
          setLoading(false);
        }
      }}
    >
      <IconRefresh aria-hidden="true" />
      Refresh stale
    </Button>
  );
}
