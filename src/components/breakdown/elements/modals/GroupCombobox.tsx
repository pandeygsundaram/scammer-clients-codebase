'use client';

import { useState } from 'react';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';

type Option = { id: string; name: string };

/**
 * Design-system picker for the group modals. Replaces the raw `<select>` /
 * `<datalist>` so the dropdown matches the rest of the app (Popover + Command).
 *
 * - `allowCreate` (rental equipment categories): a typed value that is not in
 *   the list can be added via an "Add …" row.
 * - closed (crew departments): pick from the fetched master list only.
 * - `disabledNames` are already on the project and are hidden from the list.
 */
export function GroupCombobox({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  allowCreate = false,
  disabledNames = [],
  disabled = false,
}: {
  value: string;
  onChange: (name: string) => void;
  options: Option[];
  placeholder?: string;
  searchPlaceholder?: string;
  allowCreate?: boolean;
  disabledNames?: string[];
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const taken = new Set(disabledNames.map((n) => n.toLowerCase()));
  const available = options.filter((o) => !taken.has(o.name.toLowerCase()));
  const q = query.trim().toLowerCase();
  const filtered = q
    ? available.filter((o) => o.name.toLowerCase().includes(q))
    : available;
  const exactExists =
    available.some((o) => o.name.toLowerCase() === q) || taken.has(q);
  const showCreate = allowCreate && !!q && !exactExists;

  const pick = (name: string) => {
    onChange(name);
    setQuery('');
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQuery('');
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition-colors',
            'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
        >
          <span className={cn('truncate', !value && 'text-gray-400')}>
            {value || placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-gray-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="p-0 w-[var(--radix-popover-trigger-width)] min-w-[16rem]"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {filtered.length === 0 && !showCreate && (
              <div className="py-6 text-center text-sm text-gray-400">
                No results.
              </div>
            )}
            <CommandGroup>
              {filtered.map((o) => (
                <CommandItem
                  key={o.id}
                  value={o.name}
                  onSelect={() => pick(o.name)}
                  className="cursor-pointer"
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4 text-blue-600',
                      value === o.name ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {o.name}
                </CommandItem>
              ))}
              {showCreate && (
                <CommandItem
                  value={`__create__${query}`}
                  onSelect={() => pick(query.trim())}
                  className="cursor-pointer text-blue-600"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add &ldquo;{query.trim()}&rdquo;
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
