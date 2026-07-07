"use client";

import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";

interface BookingRangeCalendarProps {
  selected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
  numberOfMonths?: number;
  defaultMonth?: Date;
  disabled?: any;
  modifiers?: any;
  modifiersClassNames?: any;
  className?: string;
}

/**
 * The project's canonical range calendar - the blue-range styling, pill nav
 * buttons and layout used by the talent BookingModal. Shared so every date-range
 * picker (booking flow, cart edit bar, ...) has an identical UX.
 *
 * Availability shading (booked/tentative/on-leave) is optional via the
 * `modifiers` / `modifiersClassNames` passthrough.
 */
export default function BookingRangeCalendar({
  selected,
  onSelect,
  numberOfMonths = 2,
  defaultMonth,
  disabled,
  modifiers,
  modifiersClassNames,
  className = "p-0",
}: BookingRangeCalendarProps) {
  return (
    <Calendar
      mode="range"
      defaultMonth={defaultMonth ?? selected?.from}
      selected={selected}
      onSelect={onSelect as any}
      numberOfMonths={numberOfMonths}
      className={className}
      disabled={disabled}
      modifiers={modifiers}
      modifiersClassNames={modifiersClassNames}
      classNames={{
        root: "w-full pt-8 relative",
        months: "flex flex-col md:flex-row gap-6 justify-center",
        month: "space-y-4 flex-1",
        month_caption: "flex justify-center pt-1 relative items-center mb-3 px-8",
        caption_label: "text-[13px] font-semibold text-zinc-900",
        nav: "absolute top-0 inset-x-0 flex items-center justify-between h-7 z-10",
        button_previous:
          "h-7 w-7 bg-white border border-zinc-100 rounded-full flex items-center justify-center hover:bg-zinc-50 transition-colors shadow-sm",
        button_next:
          "h-7 w-7 bg-white border border-zinc-100 rounded-full flex items-center justify-center hover:bg-zinc-50 transition-colors shadow-sm",
        table: "w-full border-collapse space-y-1",
        weekdays: "flex mb-1.5 justify-between px-1",
        weekday: "text-zinc-400 rounded-md w-8 font-semibold text-[10px] uppercase tracking-widest text-center",
        week: "flex w-full mt-1 justify-between px-1",
        day: "h-8 w-8 p-0 font-semibold text-zinc-900 aria-selected:opacity-100 hover:bg-zinc-100 rounded-full transition-colors",
        today: "bg-zinc-100",
        outside: "text-zinc-300 opacity-50",
        disabled: "text-zinc-300 opacity-50 line-through",
        // Selected range -> blue, matching the "Selected" legend swatch.
        day_button:
          "data-[range-start=true]:!bg-blue-500 data-[range-start=true]:!text-white data-[range-end=true]:!bg-blue-500 data-[range-end=true]:!text-white data-[range-middle=true]:!bg-blue-100 data-[range-middle=true]:!text-blue-700 data-[selected-single=true]:!bg-blue-500 data-[selected-single=true]:!text-white",
      }}
    />
  );
}
