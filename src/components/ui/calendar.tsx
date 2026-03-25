"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "react-day-picker/dist/style.css";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-4 bg-white rounded-xl", className)}
      classNames={{
        months: "flex flex-col",
        month: "space-y-4",

        caption: "flex items-center justify-between px-2",
        caption_label: "text-sm font-semibold text-zinc-900",

        nav: "flex items-center gap-1",
        nav_button:
          "h-8 w-8 flex items-center justify-center rounded-md hover:bg-zinc-100 transition-colors",

        table: "w-full border-collapse",
        head_row: "flex",
        head_cell: "w-10 text-xs font-medium text-zinc-500 text-center",

        row: "flex w-full mt-2",
        cell: "w-10 h-10 text-center text-sm relative",

        day: "h-10 w-10 rounded-md flex items-center justify-center text-sm transition-colors hover:bg-zinc-100",

        day_selected: "bg-black text-white hover:bg-black",

        day_today: "border border-black font-semibold",

        day_outside: "text-zinc-400 opacity-50",

        day_disabled: "text-zinc-300 opacity-50 cursor-not-allowed",

        day_hidden: "invisible",

        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
