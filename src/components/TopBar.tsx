'use client';

import { Fragment } from 'react';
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
              <Fragment key={crumb}>
                <BreadcrumbItem>
                  {index < trail.length - 1 ? (
                    <BreadcrumbLink href="/library">{crumb}</BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{crumb}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                {index < trail.length - 1 ? <BreadcrumbSeparator /> : null}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      {action}
    </div>
  );
}
