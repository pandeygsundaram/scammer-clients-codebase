"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-4 w-[280px]", className)}
      classNames={{
        months: "flex flex-col",
        month: "space-y-4",

        caption: "flex items-center justify-center relative mb-4",
        caption_label: "text-[16px] font-semibold text-slate-900",

        nav: "flex items-center",
        nav_button:
          "absolute h-7 w-7 flex items-center justify-center rounded-md hover:bg-slate-100 transition",
        nav_button_previous: "left-2",
        nav_button_next: "right-2",

        table: "w-full",

        head_row: "grid grid-cols-7",
        head_cell:
          "text-center text-[13px] text-slate-500 font-medium",

        row: "grid grid-cols-7",

        cell: "text-center",

        day:
          "h-9 w-9 mx-auto flex items-center justify-center rounded-md text-[14px] text-slate-900 hover:bg-slate-100",

        day_selected:
          "bg-[#4880FF] text-white",

        day_today:
          "bg-slate-200",

        day_outside:
          "text-slate-300",

        day_disabled:
          "text-slate-300 opacity-60",

        day_hidden: "invisible",
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4 text-slate-700" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-700" />
          ),
      }}
      {...props}
    />
  );
}

export { Calendar };
