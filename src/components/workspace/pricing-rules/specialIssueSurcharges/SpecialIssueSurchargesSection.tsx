import { CalendarDays, CalendarIcon, Info, Plus, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/single-calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';

import { formatShortDate, toISODate } from '../pricing.helpers';
import type { SpecialSurcharge, SurchargeFormState } from '../pricing.types';
import { SectionHeader } from '../MagazineSharedComponents';


interface SpecialIssueSurchargesSectionProps {
  surcharges: SpecialSurcharge[];
  form: SurchargeFormState;
  onFormChange: (form: SurchargeFormState) => void;
  onAddSurcharge: () => void;
  onDeleteSurcharge: (id: string) => void;
  onToggleSurcharge: (id: string) => void;
}

export function SpecialIssueSurchargesSection({
  surcharges,
  form,
  onFormChange,
  onAddSurcharge,
  onDeleteSurcharge,
  onToggleSurcharge,
}: SpecialIssueSurchargesSectionProps) {
  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
      <SectionHeader
        title="Special Issue Surcharges"
        subtitle="Add date-based surcharges for special magazine editions"
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-600">
                Issue Name
              </Label>
              <Input
                placeholder="e.g., Diwali Special"
                value={form.label}
                onChange={(e) => onFormChange({ ...form, label: e.target.value })}
                className="h-10 bg-slate-100 border-transparent focus:bg-white focus:border-[#4880FF] transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">
                  Start Date
                </Label>
                <Popover
                  open={form.startOpen}
                  onOpenChange={(startOpen) => onFormChange({ ...form, startOpen })}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 w-full justify-start text-xs bg-slate-100 border-transparent hover:bg-white hover:border-[#4880FF] font-normal"
                    >
                      <CalendarIcon
                        size={13}
                        className="mr-1.5 text-slate-400 shrink-0"
                      />
                      {form.start ? (
                        <span className="text-slate-800">
                          {formatShortDate(toISODate(form.start))}
                        </span>
                      ) : (
                        <span className="text-slate-400">dd/mm/yyyy</span>
                      )}
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="w-auto p-0" align="start" sideOffset={4}>
                    <Calendar
                      mode="single"
                      selected={form.start}
                      onSelect={(start) =>
                        onFormChange({ ...form, start, startOpen: false })
                      }
                      initialFocus
                      className="rounded-xl border-0"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">
                  End Date
                </Label>
                <Popover
                  open={form.endOpen}
                  onOpenChange={(endOpen) => onFormChange({ ...form, endOpen })}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 w-full justify-start text-xs bg-slate-100 border-transparent hover:bg-white hover:border-[#4880FF] font-normal"
                    >
                      <CalendarIcon
                        size={13}
                        className="mr-1.5 text-slate-400 shrink-0"
                      />
                      {form.end ? (
                        <span className="text-slate-800">
                          {formatShortDate(toISODate(form.end))}
                        </span>
                      ) : (
                        <span className="text-slate-400">dd/mm/yyyy</span>
                      )}
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="w-auto p-0" align="start" sideOffset={4}>
                    <Calendar
                      mode="single"
                      selected={form.end}
                      onSelect={(end) =>
                        onFormChange({ ...form, end, endOpen: false })
                      }
                      fromDate={form.start}
                      initialFocus
                      className="rounded-xl border-0"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-600">
                Price Increase %
              </Label>
              <Input
                type="number"
                placeholder="50"
                value={form.percent}
                onChange={(e) => onFormChange({ ...form, percent: e.target.value })}
                className="h-10 bg-slate-100 border-transparent focus:bg-white focus:border-[#4880FF] transition-all"
              />
            </div>

            <Button
              onClick={onAddSurcharge}
              disabled={!form.label.trim() || !form.percent}
              className="w-full h-10 bg-[#4880FF] hover:bg-[#3b6acc] text-white disabled:opacity-60"
            >
              <Plus size={16} className="mr-1.5" /> Add Special Issue
            </Button>

            <div className="flex items-start gap-3 p-4 bg-[#EEF3FF] rounded-xl border border-blue-100">
              <Info size={16} className="text-[#4880FF] mt-0.5 shrink-0" />
              <p className="text-[12px] text-[#4880FF] leading-relaxed">
                <span className="font-semibold italic">Calculation Note:</span>{' '}
                This multiplier <span className="font-semibold">overrides</span>{' '}
                the daily multiplier during the specified period. Final Cost =
                Format Price × Position Multiplier × Festival Multiplier.
              </p>
            </div>
          </div>

          <div className="hidden lg:flex justify-center">
            <div className="w-px bg-slate-200 h-full" />
          </div>
          <div className="lg:hidden border-t border-slate-200" />

          <div>
            {surcharges.length > 0 ? (
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {surcharges.map((surcharge) => (
                  <div
                    key={surcharge.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      surcharge.active
                        ? 'bg-white border-slate-200 hover:border-[#D6E4FF]'
                        : 'bg-slate-50/50 border-slate-100 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Switch
                        checked={surcharge.active}
                        onCheckedChange={() => onToggleSurcharge(surcharge.id)}
                        className="shrink-0 data-[state=checked]:bg-[#4880FF]"
                      />

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            surcharge.active ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {surcharge.label}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {surcharge.startDate && surcharge.endDate
                            ? `${surcharge.startDate} → ${surcharge.endDate}`
                            : surcharge.startDate || surcharge.endDate || 'No date set'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-semibold px-2.5 py-0.5 ${
                          surcharge.active
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-400'
                        }`}
                      >
                        +{surcharge.percent}%
                      </Badge>

                      <button
                        onClick={() => onDeleteSurcharge(surcharge.id)}
                        title="Remove"
                        className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50 p-8">
                <CalendarDays size={28} className="text-slate-300 mb-3" />
                <p className="text-sm font-medium text-slate-500">
                  No special issue surcharges yet
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Use the form to add your first special issue
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
