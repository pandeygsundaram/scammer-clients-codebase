import * as React from 'react';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface MetadataStatProps {
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
}

export function MetadataStat({
  icon: Icon,
  children,
  className,
  labelClassName,
}: MetadataStatProps) {
  return (
    <div className={cn('group flex items-center gap-2', className)}>
      <div className="rounded-full bg-slate-100 p-1.5 transition-colors group-hover:bg-[#4880FF]/10 dark:bg-gray-800">
        <Icon className="h-4 w-4 text-slate-500 transition-colors group-hover:text-[#4880FF] dark:text-gray-400" />
      </div>
      <span className={cn('font-semibold', labelClassName)}>{children}</span>
    </div>
  );
}
