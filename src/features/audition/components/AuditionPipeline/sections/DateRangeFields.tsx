"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type DateRangeFieldsProps = {
  startDate: string;
  endDate: string;
  startLabel?: string;
  endLabel?: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
};

export function DateRangeFields({
  startDate,
  endDate,
  startLabel = "Start Date",
  endLabel = "End Date",
  onStartDateChange,
  onEndDateChange,
}: DateRangeFieldsProps) {
  return (
    <div className="flex  gap-3">
      <div className="space-y-1.5 w-full">
        <Label className="text-xs font-semibold text-slate-700">
          {startLabel}
        </Label>
        <Input
          type="date"
          value={startDate}
          onChange={(event) =>
            onStartDateChange(event.target.value)
          }
          className="h-9 text-xs"
        />
      </div>

      <div className="space-y-1.5 w-full">
        <Label className="text-xs font-semibold text-slate-700">
          {endLabel}
        </Label>
        <Input
          type="date"
          value={endDate}
          onChange={(event) =>
            onEndDateChange(event.target.value)
          }
          className="h-9 text-xs"
        />
      </div>
    </div>
  );
}