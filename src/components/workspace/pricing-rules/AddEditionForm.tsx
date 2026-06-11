import { CalendarIcon, Loader2, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import { formatDateDisplay, getMultiplierFormLabel, toISODate } from './pricing.helpers';
import type { EditionFormState } from './pricing.types';
import { useState } from 'react';
import { Calendar2 } from '@/components/ui/Calendar2';

interface AddEditionFormProps {
  form: EditionFormState;
  isAdding: boolean;
  onFormChange: (form: EditionFormState) => void;
  onAddEntry: () => void;
}

export function AddEditionForm({
  form,
  isAdding,
  onFormChange,
  onAddEntry,
}: AddEditionFormProps) {
  const multiplierLabel = getMultiplierFormLabel(form.multiplier);
  const parsedMultiplier = parseFloat(form.multiplier);
  const [dateOpen, setDateOpen] = useState(false);
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <div className="bg-[#4880FF]/5 px-5 py-2.5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[#4880FF] flex items-center justify-center shrink-0">
            <Plus size={12} className="text-white" />
          </div>
          <span className="text-xs font-semibold text-slate-700">
            Add Custom Edition
          </span>
        </div>

        <span className="text-[10px] text-slate-400 hidden sm:block">
          Fields marked <span className="text-red-400">*</span> are required
        </span>
      </div>

      <div className="bg-slate-50/50 px-5 py-3.5">
        <div className="grid grid-cols-12 gap-3 items-end">
          <div className="col-span-3 space-y-1">
            <label className="text-[10px] text-slate-500 font-medium">
              Edition Name <span className="text-red-400">*</span>
            </label>
            <Input
              placeholder="e.g., April 2027"
              value={form.name}
              onChange={(e) => onFormChange({ ...form, name: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && onAddEntry()}
              className="h-8 text-xs bg-white border-slate-200 rounded-[8px] focus:border-[#4880FF]"
            />
          </div>

          <div className="col-span-3 space-y-1">
            <label className="text-[10px] text-slate-500 font-medium">
              Publish Date <span className="text-red-400">*</span>
            </label>

         

<Popover open={dateOpen} onOpenChange={setDateOpen}>
  <PopoverTrigger asChild>
    <Button
      type="button"
      variant="outline"
      className="h-8 w-full justify-start text-xs bg-white border-slate-200 hover:bg-white hover:border-[#4880FF] font-normal"
    >
      <CalendarIcon size={12} className="mr-1.5 text-slate-400 shrink-0" />

      {form.date ? (
        <span className="text-slate-800">
          {formatDateDisplay(toISODate(form.date))}
        </span>
      ) : (
        <span className="text-slate-400">dd/mm/yyyy</span>
      )}
    </Button>
  </PopoverTrigger>

<PopoverContent className="w-auto rounded-xl border border-slate-200 bg-white p-0 shadow-[0_12px_32px_rgba(15,23,42,0.16)] z-[9999]" align="start" sideOffset={6}>
  <Calendar2
    mode="single"
    selected={form.date ?? undefined}
    onSelect={(date) => {
      if (!date) return;
      onFormChange({ ...form, date });
      setDateOpen(false);
    }}
    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
    initialFocus
  />
</PopoverContent>
</Popover>
          </div>

          <div className="col-span-1" />

          <div className="col-span-2 space-y-1">
            <label className="text-[10px] text-slate-500 font-medium text-center block">
              Multiplier
            </label>
            <div className="flex justify-center">
              <Input
                type="number"
                step="0.05"
                min="0.1"
                max="10"
                placeholder="1.0"
                value={form.multiplier}
                onChange={(e) =>
                  onFormChange({ ...form, multiplier: e.target.value })
                }
                className="h-8 w-20 text-center text-xs rounded-[8px] bg-white border-slate-200 focus:border-[#4880FF]"
              />
            </div>

            {/* {form.multiplier && (
              <p
                className={`text-[10px] text-center font-medium ${
                  parsedMultiplier > 1
                    ? 'text-[#4880FF]'
                    : parsedMultiplier < 1
                      ? 'text-emerald-600'
                      : 'text-slate-400'
                }`}
              >
                {multiplierLabel}
              </p>
            )} */}
          </div>

          <div className="col-span-3 flex justify-end">
            <Button
              onClick={onAddEntry}
              size="sm"
              disabled={!form.name.trim() || !form.date || isAdding}
              className="h-8 bg-[#4880FF] hover:bg-[#3b6acc] text-white text-xs shadow-sm disabled:opacity-60"
            >
              {isAdding ? (
                <>
                  <Loader2 size={13} className="mr-1 animate-spin" /> Adding…
                </>
              ) : (
                <>
                  <Plus size={14} className="mr-1" /> Add Edition
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
