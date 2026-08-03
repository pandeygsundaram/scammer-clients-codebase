"use client";

import { Clock } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

const hours = Array.from({ length: 12 }, (_, i) =>
  (i + 1).toString().padStart(2, "0"),
);

const minutes = Array.from({ length: 12 }, (_, i) =>
  (i * 5).toString().padStart(2, "0"),
);

export function TimePicker({ value, onChange }: any) {
  const [open, setOpen] = useState(false);

  const { hour, minute, period } = useMemo(() => {
    if (!value) return { hour: "09", minute: "00", period: "AM" };

    const [h, m] = value.split(":");
    let hourNum = parseInt(h);

    const p = hourNum >= 12 ? "PM" : "AM";

    hourNum = hourNum % 12;
    if (hourNum === 0) hourNum = 12;

    return {
      hour: hourNum.toString().padStart(2, "0"),
      minute: m,
      period: p,
    };
  }, [value]);

  function updateTime(h: string, m: string, p: string) {
    let hour24 = parseInt(h);

    if (p === "PM" && hour24 !== 12) hour24 += 12;
    if (p === "AM" && hour24 === 12) hour24 = 0;

    const formatted = `${hour24.toString().padStart(2, "0")}:${m}:00`;

    onChange(formatted);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start font-medium">
          <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
          {value ? `${hour}:${minute} ${period}` : "Select time"}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[260px] p-4">
        <div className="flex justify-between gap-2">
          {/* HOURS */}
          <div className="flex flex-col items-center w-full">
            <p className="text-xs text-muted-foreground mb-2">Hour</p>

            <div
              className="h-44 overflow-y-auto rounded-md border bg-muted/20 p-1 space-y-1"
              onWheel={(e) => e.stopPropagation()}
            >
              {hours.map((h) => (
                <button
                  key={h}
                  className={`w-full rounded-md px-2 py-1 text-sm transition
                    ${
                      h === hour
                        ? "border-[#4880FF] border  text-[#4880FF] "
                        : "hover:bg-muted"
                    }`}
                  onClick={() => updateTime(h, minute, period)}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {/* MINUTES */}
          <div className="flex flex-col items-center w-full">
            <p className="text-xs text-muted-foreground mb-2">Minute</p>

            <div
              className="h-44 overflow-y-auto rounded-md border bg-muted/20 p-1 space-y-1"
              onWheel={(e) => e.stopPropagation()}
            >
              {minutes.map((m) => (
                <button
                  key={m}
                  className={`w-full rounded-md px-2 py-1 text-sm transition
                    ${
                      m === minute
                        ? "border-[#4880FF] border  text-[#4880FF] "
                        : "hover:bg-muted"
                    }`}
                  onClick={() => updateTime(hour, m, period)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* AM PM */}
          <div className="flex flex-col items-center w-full">
            <p className="text-xs text-muted-foreground mb-2">Period</p>

            <div className="space-y-1">
              {["AM", "PM"].map((p) => (
                <button
                  key={p}
                  className={`w-full rounded-md px-3 py-1 text-sm transition
                    ${
                      p === period
                        ? "border-[#4880FF] border  text-[#4880FF] "
                        : "hover:bg-muted"
                    }`}
                  onClick={() => updateTime(hour, minute, p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
