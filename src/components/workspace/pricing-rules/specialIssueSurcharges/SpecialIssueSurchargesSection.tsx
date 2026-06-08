import { CalendarDays, CalendarIcon, Info, Pencil, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DayPicker } from "react-day-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

import { formatShortDate, toISODate } from "../pricing.helpers";
import type { SpecialSurcharge, SurchargeFormState } from "../pricing.types";
import { SectionHeader } from "../MagazineSharedComponents";


function CompactCalendar({
  selected,
  onSelect,
  fromDate,
}: {
  selected?: Date;
  onSelect: (date?: Date) => void;
  fromDate?: Date;
}) {
  return (
    <DayPicker
      mode="single"
      selected={selected}
      onSelect={onSelect}
      disabled={fromDate ? { before: fromDate } : undefined}
      showOutsideDays
      className="w-[312px] rounded-xl bg-white p-4 text-slate-900"
      classNames={{
        months: "relative flex flex-col",
        month: "w-full space-y-4",
        month_caption: "relative flex h-8 items-center justify-center",
        caption_label: "text-sm font-semibold text-slate-900",
        nav: "absolute inset-x-0 top-0 z-10 flex items-center justify-between",
        button_previous:
          "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#173B8F] hover:bg-blue-50",
        button_next:
          "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#173B8F] hover:bg-blue-50",
        month_grid: "w-full table-fixed border-collapse",
        weekdays: "grid grid-cols-7",
        weekday:
          "flex h-8 items-center justify-center text-center text-xs font-medium text-slate-500",
        weeks: "mt-1 block",
        week: "mt-1 grid grid-cols-7",
        day: "flex h-9 w-full items-center justify-center p-0 text-center",
        day_button:
          "inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-normal text-slate-800 hover:bg-blue-50 hover:text-[#173B8F]",
        selected:
          "[&>button]:bg-[#4880FF] [&>button]:text-white [&>button]:hover:bg-[#3B6FE8] [&>button]:hover:text-white",
        today:
          "[&>button]:font-semibold [&>button]:text-[#1746D1] [&>button]:ring-1 [&>button]:ring-[#4880FF]/35",
        outside: "opacity-40",
        disabled:
          "opacity-35 [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent",
        hidden: "invisible",
      }}
    />
  );
}

interface SpecialIssueSurchargesSectionProps {
  surcharges: SpecialSurcharge[];
  form: SurchargeFormState;
  onFormChange: (form: SurchargeFormState) => void;
  onAddSurcharge: () => void;
  onDeleteSurcharge: (id: string) => void;
  onToggleSurcharge: (id: string) => void;
  onEditSurcharge?: (id: string) => void;
  editingSurchargeId?: string | null;
  savingSurcharge?: boolean;
}

export function SpecialIssueSurchargesSection({
  surcharges,
  form,
  onFormChange,
  onAddSurcharge,
  onDeleteSurcharge,
  onToggleSurcharge,
  onEditSurcharge,
  editingSurchargeId = null,
  savingSurcharge = false,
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
                onChange={(e) =>
                  onFormChange({ ...form, label: e.target.value })
                }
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
                  onOpenChange={(startOpen) =>
                    onFormChange({ ...form, startOpen })
                  }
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

                  <PopoverContent
                    align="start"
                    side="bottom"
                    sideOffset={6}
                    collisionPadding={16}
                    className="z-[9999] h-auto w-[312px] min-w-[312px] max-w-[312px] overflow-visible rounded-xl border border-slate-200 bg-white p-0 shadow-[0_12px_32px_rgba(15,23,42,0.16)]"
                  >
                    <CompactCalendar
                      selected={form.start}
                      onSelect={(start) =>
                        onFormChange({ ...form, start, startOpen: false })
                      }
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

                  <PopoverContent
                    align="start"
                    side="bottom"
                    sideOffset={6}
                    collisionPadding={16}
                    className="z-[9999] h-auto w-[312px] min-w-[312px] max-w-[312px] overflow-visible rounded-xl border border-slate-200 bg-white p-0 shadow-[0_12px_32px_rgba(15,23,42,0.16)]"
                  >
                    <CompactCalendar
                      selected={form.end}
                      fromDate={form.start}
                      onSelect={(end) =>
                        onFormChange({ ...form, end, endOpen: false })
                      }
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-600">
                Price Increase %
              </Label>
              <Input
                type="number"
                placeholder="50"
                value={form.multiplier}
                onChange={(e) => onFormChange({ ...form, percent: Number(e.target.value) })}
                className="h-10 bg-slate-100 border-transparent focus:bg-white focus:border-[#4880FF] transition-all"
              />
            </div> */}

            <div className="space-y-2">
              {/* ✅ FIXED: Inline fontWeight style */}
              <div className="flex items-center justify-between">
                <label
                  className="block text-sm text-slate-700"
                  style={{ fontWeight: 600 }}
                >
                  Price Multiplier
                </label>
<p
  className={`text-xs font-normal ${
    form.multiplier === 1.0
      ? "w-fit rounded-[8px] bg-[#F8FAFC] px-2 py-1 text-[11px] font-[500] text-[#62748E] border border-[#E2E8F0]"
      : Number(form.multiplier) >= 1
   ? "w-fit rounded-[8px] bg-[#ECFDF5] px-2 py-1 text-[11px] font-[500] text-[#009966] border border-[#A4F4CF]"
                      : "w-fit rounded-[8px]  px-2 py-1 border border-[#FEE685] font-[400] bg-[#FFFBEBB2] text-[12px] text-[#973C00]"
  }`}
>
  {form.multiplier === 1.0
    ? "Standard pricing (no change)"
    : `${Number(form.multiplier) >= 1 ? "+" : ""}${((form.multiplier - 1) * 100).toFixed(0)}% ${
        Number(form.multiplier) < 1 ? "decrease" : "price increase"
      }`}
</p>
              </div>

              <input
                type="number"
                step="0.1"
                placeholder="1.3"
                value={form.multiplier}
                onChange={(e) =>
                  onFormChange({ ...form, multiplier: Number(e.target.value) })
                }
                className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] focus:outline-none focus:ring-offset-0 transition-all font-normal"
                required
              />
            </div>

            <Button
              onClick={onAddSurcharge}
              disabled={
                savingSurcharge ||
                !form.label.trim() ||
                !form.start ||
                !form.end ||
                !Number.isFinite(Number(form.multiplier))
              }
              className="w-full h-10 bg-[#4880FF] hover:bg-[#3b6acc] text-white disabled:opacity-60"
            >
              <Plus size={16} className="mr-1.5" />
              {savingSurcharge
                ? "Saving..."
                : editingSurchargeId
                  ? "Update Special Issue"
                  : "Add Special Issue"}
            </Button>

            <div className="flex items-start gap-3 p-4 bg-[#EEF3FF] rounded-xl border border-blue-100">
              <Info size={16} className="text-[#4880FF] mt-0.5 shrink-0" />
              <p className="text-[12px] text-[#4880FF] leading-relaxed">
                <span className="font-semibold italic">Calculation Note:</span>{" "}
                This multiplier <span className="font-semibold">overrides</span>{" "}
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
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {surcharges.map((surcharge) => (
                  <div
                    key={surcharge.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      surcharge.active
                        ? "bg-white border-slate-200 hover:border-[#D6E4FF]"
                        : "bg-slate-50/50 border-slate-100 opacity-60"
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
                            surcharge.active
                              ? "text-slate-900"
                              : "text-slate-400"
                          }`}
                        >
                          {surcharge.label}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {surcharge.startDate && surcharge.endDate
                            ? `${surcharge.startDate} → ${surcharge.endDate}`
                            : surcharge.startDate ||
                              surcharge.endDate ||
                              "No date set"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                    
                      <p
  className={`text-xs font-normal ${
    surcharge.multiplier === 1.0
      ? "w-fit rounded-[8px] bg-[#F8FAFC] px-2 py-1 text-[11px] font-[500] text-[#62748E] border border-[#E2E8F0]"
      : Number(surcharge.multiplier) >= 1
   ? "w-fit rounded-[8px] bg-[#ECFDF5] px-2 py-1 text-[11px] font-[500] text-[#009966] border border-[#A4F4CF]"
                      : "w-fit rounded-[8px]  px-2 py-1 border border-[#FEE685] font-[400] bg-[#FFFBEBB2] text-[12px] text-[#973C00]"
  }`}
>
  {surcharge.multiplier === 1.0
    ? "Standard pricing"
    : `${Number(surcharge.multiplier) >= 1 ? "+" : ""}${((surcharge.multiplier - 1) * 100).toFixed(0)}% 
      `}
</p>

                      {onEditSurcharge && (
                        <button
                          onClick={() => onEditSurcharge(surcharge.id)}
                          title="Edit"
                          className={`p-1 rounded transition-colors ${
                            editingSurchargeId === surcharge.id
                              ? "text-[#4880FF] bg-blue-50"
                              : "text-slate-400 hover:text-[#4880FF] hover:bg-blue-50"
                          }`}
                        >
                          <Pencil size={14} />
                        </button>
                      )}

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
