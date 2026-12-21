import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { listCollections } from '@/lib/db/queries';
import { SidebarNav } from './SidebarNav';
import { TopBar } from './TopBar';

export async function AppShell({
  trail,
  action,
  children,
}: {
  trail: string[];
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const collections = await listCollections();
  return (
    <SidebarProvider style={{ '--sidebar-width': '13.75rem' } as React.CSSProperties}>
      <Sidebar collapsible="offcanvas" className="border-sidebar-border">
        <SidebarHeader className="flex h-12 items-center gap-2 px-4 font-mono text-sm">
          <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
          skillshelf
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav collections={collections} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <TopBar trail={trail} action={action} />
        <div className="mx-auto w-full max-w-[1200px] flex-1 space-y-6 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
