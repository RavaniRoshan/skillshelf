'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconBookmark, IconGitCompare, IconPlus, IconSettings } from '@tabler/icons-react';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { Collection } from '@/lib/db/types';

const LINKS = [
  { href: '/', label: 'Library', icon: IconBookmark },
  { href: '/save', label: 'Save', icon: IconPlus },
  { href: '/compare', label: 'Compare', icon: IconGitCompare },
  { href: '/settings', label: 'Settings', icon: IconSettings },
];

export function SidebarNav({ collections }: { collections: Collection[] }) {
  const pathname = usePathname();
  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel className="font-mono text-xs">shelf</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {LINKS.map(({ href, label, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={href === '/' ? pathname === '/' : pathname.startsWith(href)}
                  render={<Link href={href} />}
                  className={href === '/' ? 'relative before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-brand' : ''}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      {collections.length ? (
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-xs">collections</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {collections.map((collection) => (
                <SidebarMenuItem key={collection.slug}>
                  <SidebarMenuButton render={<Link href={`/?collection=${collection.slug}`} />}>
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full bg-brand"
                      style={collection.color ? { backgroundColor: collection.color } : undefined}
                    />
                    {collection.name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ) : null}
    </>
  );
}
