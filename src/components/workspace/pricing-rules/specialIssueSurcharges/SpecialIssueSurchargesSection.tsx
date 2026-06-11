"use client";

import { motion } from "motion/react";
import { Calendar, CalendarIcon, Info, Plus } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

import { formatShortDate, toISODate } from "../pricing.helpers";
import type { SpecialSurcharge, SurchargeFormState } from "../pricing.types";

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
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h3 className="text-xl font-semibold text-gray-900">
            {editingSurchargeId
              ? "Edit Special Issue Surcharge"
              : "Add Special Issue Surcharge"}
          </h3>
        </div>

        <div className="p-6">
          <div className="mb-6 flex gap-3 rounded-lg border border-blue-200 bg-blue-50/50 p-4">
            <Info size={17} className="mt-0.5 shrink-0 text-blue-700" />
            <p className="text-[14px] text-blue-800">
              <span className="font-semibold">Calculation Note:</span> This
              multiplier overrides the daily multiplier during the specified
              period. Final Cost = Format Price × Position Multiplier × Festival
              Multiplier.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Issue Name
              </label>
              <input
                type="text"
                placeholder="e.g., Diwali Special"
                value={form.label}
                onChange={(e) =>
                  onFormChange({ ...form, label: e.target.value })
                }
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-gray-900 placeholder-gray-400 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Start Date
                </label>
                <Popover
                  open={form.startOpen}
                  onOpenChange={(startOpen) =>
                    onFormChange({ ...form, startOpen })
                  }
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-11 w-full justify-start rounded-lg border-gray-200 bg-gray-50 px-3 text-sm font-normal hover:bg-white"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
                      {form.start ? (
                        <span className="text-gray-900">
                          {formatShortDate(toISODate(form.start))}
                        </span>
                      ) : (
                        <span className="text-gray-400">dd/mm/yyyy</span>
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

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  End Date
                </label>
                <Popover
                  open={form.endOpen}
                  onOpenChange={(endOpen) => onFormChange({ ...form, endOpen })}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-11 w-full justify-start rounded-lg border-gray-200 bg-gray-50 px-3 text-sm font-normal hover:bg-white"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
                      {form.end ? (
                        <span className="text-gray-900">
                          {formatShortDate(toISODate(form.end))}
                        </span>
                      ) : (
                        <span className="text-gray-400">dd/mm/yyyy</span>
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

            <div className="space-y-2">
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
                        Number(form.multiplier) < 1
                          ? "decrease"
                          : "price increase"
                      }`}
                </p>
              </div>

              <input
                type="number"
                step="0.01"
                placeholder="1.3"
                value={form.multiplier}
                onChange={(e) =>
                  onFormChange({ ...form, multiplier: Number(e.target.value) })
                }
                className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] focus:outline-none focus:ring-offset-0 transition-all font-normal"
                required
              />
            </div>

            <motion.button
              type="button"
              onClick={onAddSurcharge}
              disabled={
                savingSurcharge ||
                !form.label.trim() ||
                !form.start ||
                !form.end ||
                !Number.isFinite(Number(form.multiplier))
              }
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 py-2 font-semibold text-white shadow-sm transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-5 w-5" />
              {savingSurcharge
                ? "Saving..."
                : editingSurchargeId
                  ? "Update Special Issue"
                  : "Add Special Issue"}
            </motion.button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h3 className="text-base font-semibold text-slate-800">
            Active Surcharges
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Automatically applied during selected date ranges
          </p>
        </div>

        <div className="p-6">
          {surcharges.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500">No active surcharges yet</p>
            </div>
          ) : (
            <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
              {surcharges.map((surcharge, index) => {
                const isActive = surcharge.active === true;
                const percentageChange =
                  (Number(surcharge.multiplier) - 1) * 100;
                const isPriceIncrease = percentageChange > 0;
                const isPriceDecrease = percentageChange < 0;

                return (
                  <motion.div
                    key={surcharge.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className={`rounded-lg border p-4 transition-all ${
                      isActive
                        ? "border-gray-200 bg-white"
                        : "border-gray-200 bg-gray-100"
                    }`}
                  >
                    <div className="mb-3 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="mb-2 flex items-center gap-2">
                          <h4
                            className={`truncate font-semibold ${
                              isActive ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {surcharge.label}
                          </h4>

                          <span
                            className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
                              !isActive
                                ? "border-gray-200 bg-gray-100 text-gray-400"
                                : isPriceIncrease
                                  ? "border-blue-200 bg-blue-50 text-blue-500"
                                  : isPriceDecrease
                                    ? "border-orange-200 bg-orange-50 text-orange-600"
                                    : "border-gray-200 bg-gray-50 text-gray-500"
                            }`}
                          >
                            {percentageChange > 0 ? "+" : ""}
                            {percentageChange.toFixed(0)}%
                          </span>
                        </div>

                        <p
                          className={`flex items-center gap-1 text-sm ${
                            isActive ? "text-gray-500" : "text-gray-400"
                          }`}
                        >
                          <Calendar className="h-4 w-4 shrink-0" />
                          {surcharge.startDate && surcharge.endDate
                            ? `${surcharge.startDate} - ${surcharge.endDate}`
                            : surcharge.startDate ||
                              surcharge.endDate ||
                              "No date set"}
                        </p>
                      </div>

                      <Switch
                        checked={isActive}
                        onCheckedChange={() => onToggleSurcharge(surcharge.id)}
                        className="shrink-0 data-[state=checked]:bg-blue-600"
                      />
                    </div>

                    <div className="flex items-center gap-2 border-t border-gray-200 pt-3">
                      {onEditSurcharge && (
                        <button
                          type="button"
                          onClick={() => onEditSurcharge(surcharge.id)}
                          className={`text-sm font-medium ${
                            editingSurchargeId === surcharge.id
                              ? "text-blue-600"
                              : isActive
                                ? "text-gray-600 hover:text-blue-600"
                                : "text-gray-400 hover:text-gray-500"
                          }`}
                        >
                          Edit
                        </button>
                      )}

                      {onEditSurcharge && (
                        <span className="text-gray-300">|</span>
                      )}

                      <button
                        type="button"
                        onClick={() => onDeleteSurcharge(surcharge.id)}
                        className={`text-sm font-medium ${
                          isActive
                            ? "text-gray-600 hover:text-red-600"
                            : "text-gray-400 hover:text-gray-500"
                        }`}
                      >
                        Remove
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
