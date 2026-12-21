import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background">
      <div className="flex items-center gap-3">
        <Button>Save skill</Button>
        <Badge variant="secondary">want</Badge>
      </div>
      <p className="font-mono text-xs text-muted-foreground">skillshelf / scaffold</p>
    </main>
  );
}
