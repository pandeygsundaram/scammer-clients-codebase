"use client";

import { Clock, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const PRESET_DURATIONS = ["8", "24"] as const;

interface DailyRateSectionProps {
  dayShiftRate: string;
  dayShiftDuration: string;
  onRateChange: (value: string) => void;
  onDurationChange: (value: string) => void;
  title?: string;
  subtitle?: string;
}

export const DailyRateSection = ({
  dayShiftRate,
  dayShiftDuration,
  onRateChange,
  onDurationChange,
  title = "Daily Rate",
  subtitle = "Per day charge",
}: DailyRateSectionProps) => {
  const isCustomActive =
    dayShiftDuration === "" ||
    (!PRESET_DURATIONS.includes(
      dayShiftDuration as (typeof PRESET_DURATIONS)[number],
    ) &&
      dayShiftDuration !== undefined);
  const activePreset = isCustomActive ? null : dayShiftDuration || "8";
  const shiftDurationLabel = isCustomActive
    ? dayShiftDuration.trim()
      ? `${dayShiftDuration.trim()} Hrs Shift`
      : "Shift"
    : `${activePreset} Hrs Shift`;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-6 w-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
          <Clock className="h-3 w-3 text-emerald-500" />
        </div>
        <div>
          <h4 className="text-[13px] font-semibold text-zinc-900">
            {title}{" "}
            <span className="text-zinc-400 font-normal">
              ({shiftDurationLabel})
            </span>
            <span className="text-red-500 ml-0.5">*</span>
          </h4>
          <p className="text-[11px] text-zinc-400">{subtitle}</p>
        </div>
      </div>

      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-zinc-400">
          ₹
        </span>
        <Input
          placeholder="0"
          value={dayShiftRate}
          onChange={(e) => onRateChange(e.target.value)}
          className="h-10 text-[14px] pl-7 pr-14 bg-zinc-50/60 border-zinc-200 focus-visible:ring-orange-500 rounded-xl"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-zinc-400 font-medium">
          / day
        </span>
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-medium text-zinc-400">
          Shift Duration (Hours)
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_DURATIONS.map((h) => {
            const isSelected = activePreset === h;

            return (
              <Button
                key={h}
                type="button"
                variant="outline"
                onClick={() => onDurationChange(h)}
                className={cn(
                  "h-8 rounded-lg border px-2.5 text-[12px] font-medium transition-all",
                  isSelected
                    ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-200/60"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:bg-zinc-50",
                )}
              >
                {h}hrs
              </Button>
            );
          })}

          {isCustomActive ? (
            <div className="h-8 rounded-lg border px-2.5 text-[12px] font-medium transition-all flex items-center gap-1.5 border-blue-400 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-200/60">
              <Plus className="h-3 w-3 shrink-0" />
              <Input
                autoFocus
                type="number"
                min={1}
                max={48}
                placeholder="e.g. 16"
                value={dayShiftDuration}
                onChange={(e) => onDurationChange(e.target.value)}
                className="h-6 w-[52px] border-none bg-transparent p-0 text-[12px] font-medium text-blue-700 placeholder:text-blue-400 focus-visible:ring-0 shadow-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-[11px] text-blue-400">hrs</span>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onDurationChange("8")}
                className="h-5 w-5 p-0 text-blue-400 hover:text-blue-600 hover:bg-transparent"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => onDurationChange("")}
              className="h-8 rounded-lg border border-dashed border-zinc-300 px-2.5 text-[12px] font-medium transition-all flex items-center gap-1 text-zinc-400 hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/30"
            >
              <Plus className="h-3 w-3" />
              Custom
            </Button>
          )}
        </div>

        <p className="text-[11px] text-zinc-400">
          Standard working hours per shooting day
        </p>
      </div>
    </div>
  );
};
