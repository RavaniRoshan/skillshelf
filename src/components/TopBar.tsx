'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { SidebarTrigger } from '@/components/ui/sidebar';

export function TopBar({ trail, action }: { trail: string[]; action?: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/80 px-4 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger />
        <Breadcrumb className="font-mono text-xs">
          <BreadcrumbList>
            {trail.map((crumb, index) => (
              <BreadcrumbItem key={crumb}>
                {index < trail.length - 1 ? <BreadcrumbLink href="/library">{crumb}</BreadcrumbLink> : <BreadcrumbPage>{crumb}</BreadcrumbPage>}
                {index < trail.length - 1 ? <BreadcrumbSeparator /> : null}
              </BreadcrumbItem>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      {action}
    </div>
  );
}
