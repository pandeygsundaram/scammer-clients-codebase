import * as React from 'react';

import { cn } from '@/lib/utils';

import { ProfileLogo } from '@/components/ui/profile-logo';

export interface EntityProfileHeaderProps {
  logoSrc?: string | null;
  logoAlt: string;
  entityName: string;
  namePlaceholder?: string;
  initialFallback?: string;
  description: string;
  badge?: React.ReactNode;
  metadata?: React.ReactNode;
  className?: string;
  logoClassName?: string;
}

export function EntityProfileHeader({
  logoSrc,
  logoAlt,
  entityName,
  namePlaceholder = 'Publication Name',
  initialFallback = 'P',
  description,
  badge,
  metadata,
  className,
  logoClassName,
}: EntityProfileHeaderProps) {
  const displayName = entityName || namePlaceholder;

  return (
    <div className={cn('flex flex-col gap-8 md:flex-row md:items-start', className)}>
      <ProfileLogo
        src={logoSrc}
        alt={logoAlt}
        name={entityName}
        initialFallback={initialFallback}
        className={logoClassName}
      />
      <div className="min-w-0 flex-1 py-1">
        <div className="mb-4 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                {displayName}
              </h1>
              {badge}
            </div>
            <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
              {description}
            </p>
          </div>
        </div>
        {metadata ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600 dark:text-gray-400">
            {metadata}
          </div>
        ) : null}
      </div>
    </div>
  );
}
