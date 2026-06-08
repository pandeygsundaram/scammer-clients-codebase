"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function CalendarChevron({
  orientation,
  className,
}: {
  orientation?: "left" | "right" | "up" | "down";
  className?: string;
}) {
  const rotation =
    orientation === "right"
      ? "rotate-180"
      : orientation === "up"
        ? "rotate-90"
        : orientation === "down"
          ? "-rotate-90"
          : "";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4", rotation, className)}
    >
      <path
        d="M15 18l-6-6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Calendar2({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "w-[312px] rounded-xl bg-white p-4 text-slate-900",
        className,
      )}
      classNames={{
   
        months: "relative flex flex-col",
        month: "w-full space-y-4",

        month_caption: "relative flex h-8 items-center justify-center",
        caption_label: "text-sm font-semibold text-slate-900",

        nav: "absolute inset-x-0 top-0 z-10 flex items-center justify-between",
        button_previous:
          "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#173B8F] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4880FF]/30",
        button_next:
          "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#173B8F] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4880FF]/30",

        month_grid: "w-full table-fixed border-collapse",
        weekdays: "grid grid-cols-7",
        weekday:
          "flex h-8 items-center justify-center text-center text-xs font-medium text-slate-500",
        weeks: "mt-1 block",
        week: "mt-1 grid grid-cols-7",

        day: "flex h-9 w-full items-center justify-center p-0 text-center",
        day_button:
          "inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-normal text-slate-800 transition-colors hover:bg-blue-50 hover:text-[#173B8F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4880FF]/30",

        selected:
          "[&>button]:bg-[#4880FF] [&>button]:text-white [&>button]:hover:bg-[#3B6FE8] [&>button]:hover:text-white",
        today:
          "[&>button]:font-semibold [&>button]:text-[#1746D1] [&>button]:ring-1 [&>button]:ring-[#4880FF]/35",
        outside: "opacity-40",
        disabled:
          "opacity-35 [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent [&>button]:hover:text-slate-800",
        hidden: "invisible",

        ...classNames,
      }}
      components={{
        Chevron: CalendarChevron,
      }}
      {...props}
    />
  );
}

Calendar2.displayName = "Calendar2";

export { Calendar2 };
