import * as React from 'react';

import { cn } from '@/lib/utils';

export interface ProfileLogoProps {
  src?: string | null;
  alt: string;
  /** Used for the fallback initial when `src` is missing */
  name?: string;
  /** Single letter (or string) when there is no name */
  initialFallback?: string;
  className?: string;
}

export function ProfileLogo({
  src,
  alt,
  name,
  initialFallback = 'P',
  className,
}: ProfileLogoProps) {
  const initial =
    name && name.length > 0 ? name.charAt(0) : initialFallback;

  return (
    <div
      className={cn(
        'flex h-36 w-36 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 shadow-sm dark:border-gray-700 dark:bg-gray-800',
        className
      )}
    >
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
          {initial}
        </span>
      )}
    </div>
  );
}
