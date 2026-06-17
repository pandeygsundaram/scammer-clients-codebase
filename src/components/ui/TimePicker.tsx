"use client";

import { Clock } from "lucide-react";
import { useMemo, useState } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import {
  Popover,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

    const formatted = `${hour24.toString().padStart(2, "0")}:${m}`;

    onChange(formatted);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start font-medium">
          <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
          {value ? `${hour}:${minute} ${period}` : "Select time"}
        </Button>
      </PopoverTrigger>

      <PopoverPrimitive.Content 
        align="center"
        sideOffset={4}
        className={cn(
          "bg-white text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden w-[260px]",
        )}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => {
          // Prevent closing or locking scroll if interacting with the scrollbar
          if (e.target instanceof HTMLElement && e.target.closest(".overflow-y-auto")) {
            e.preventDefault();
          }
        }}
      >
        <div className="flex justify-between gap-2">
          {/* HOURS */}
          <div className="flex flex-col items-center w-full">
            <p className="text-xs text-muted-foreground mb-2">Hour</p>

            <div className="h-44 overflow-y-auto rounded-md border bg-muted/20 p-1 space-y-1">
              {hours.map((h) => (
                <button
                  key={h}
                  className={`w-full rounded-md px-2 py-1 text-sm transition
                    ${
                      h === hour
                        ? "bg-primary text-primary-foreground"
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

            <div className="h-44 overflow-y-auto rounded-md border bg-muted/20 p-1 space-y-1">
              {minutes.map((m) => (
                <button
                  key={m}
                  className={`w-full rounded-md px-2 py-1 text-sm transition
                    ${
                      m === minute
                        ? "bg-primary text-primary-foreground"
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
                        ? "bg-primary text-primary-foreground"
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
      </PopoverPrimitive.Content>
    </Popover>
  );
}
