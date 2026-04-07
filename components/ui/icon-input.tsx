import * as React from 'react';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Input, type InputProps } from '@/components/ui/input';

export interface IconInputProps extends InputProps {
  icon: LucideIcon;
  iconClassName?: string;
  /** Padding for a trailing action (clear button, etc.) */
  inputClassName?: string;
}

const IconInput = React.forwardRef<HTMLInputElement, IconInputProps>(
  (
    { className, icon: Icon, iconClassName, inputClassName, ...props },
    ref
  ) => {
    return (
      <div className={cn('relative', className)}>
        <Icon
          className={cn(
            'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground',
            iconClassName
          )}
          aria-hidden
        />
        <Input
          ref={ref}
          className={cn('pl-9', inputClassName)}
          {...props}
        />
      </div>
    );
  }
);
IconInput.displayName = 'IconInput';

export { IconInput };
