import * as React from 'react';

import { cn } from '@/lib/utils';

export interface SidebarInsetLayoutProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  /** Applied to the main column (right of sidebar) */
  insetClassName?: string;
}

export function SidebarInsetLayout({
  sidebar,
  children,
  insetClassName,
}: SidebarInsetLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {sidebar}
      <div
        className={cn(
          'ml-64 flex flex-1 flex-col overflow-hidden',
          insetClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
