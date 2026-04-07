import * as React from 'react';

import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

export interface FieldProps {
  id?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  /** When false, label is not tied to a control (e.g. custom widgets) */
  labelAs?: 'label' | 'span';
}

/**
 * Vertical stack: optional label, description, control, error.
 * Pair with {@link Input}, {@link Textarea}, or any form control; pass matching `id` / `htmlFor`.
 */
export function Field({
  id,
  label,
  description,
  error,
  className,
  children,
  labelAs = 'label',
}: FieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {label != null &&
        (labelAs === 'label' ? (
          <Label htmlFor={id}>{label}</Label>
        ) : (
          <span className="text-sm font-medium leading-none">{label}</span>
        ))}
      {description != null && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      {children}
      {error != null && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
