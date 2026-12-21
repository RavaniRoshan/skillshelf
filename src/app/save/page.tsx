import { Suspense } from 'react';
import { AppShell } from '@/components/AppShell';
import { SavePreview } from '@/components/SavePreview';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

export default async function SavePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const params = await searchParams;
  return (
    <AppShell trail={['shelf', 'save']}>
      <Suspense fallback={<Skeleton className="h-64 w-full max-w-[640px]" />}>
        <SavePreview initialInput={params.url ?? ''} />
      </Suspense>
    </AppShell>
  );
}
