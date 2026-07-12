"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type TimeRangeFieldsProps = {
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
};

export function TimeRangeFields({
  from,
  to,
  onFromChange,
  onToChange,
}: TimeRangeFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700">
          From
        </Label>
        <Input
          type="time"
          value={from}
          onChange={(event) => onFromChange(event.target.value)}
          className="h-9 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700">
          To
        </Label>
        <Input
          type="time"
          value={to}
          onChange={(event) => onToChange(event.target.value)}
          className="h-9 text-xs"
        />
      </div>
    </div>
  );
}