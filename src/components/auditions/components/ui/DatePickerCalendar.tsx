import { useState } from "react";
import { Calendar as CalendarWidget } from "./calendar";
import { format, parse } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface DatePickerCalendarProps {
  value: string;
  onChange: (value: string) => void;
}

export function DatePickerCalendar({
  value,
  onChange,
}: DatePickerCalendarProps) {
  const [view, setView] = useState<"calendar" | "yearMonth">("calendar");
  const [displayMonth, setDisplayMonth] = useState(() => {
    if (value) {
      return parse(value, "yyyy-MM-dd", new Date());
    }
    return new Date();
  });
  const [expandedYear, setExpandedYear] = useState<number | null>(null);

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonthIdx = today.getMonth();
  const years = Array.from({ length: 7 }, (_, i) => currentYear + i);

  const selectedDate = value
    ? parse(value, "yyyy-MM-dd", new Date())
    : undefined;

  const isMonthDisabled = (year: number, monthIndex: number) => {
    if (year < currentYear) return true;
    if (year === currentYear && monthIndex < currentMonthIdx) return true;
    return false;
  };

  const handleMonthSelect = (year: number, monthIndex: number) => {
    setDisplayMonth(new Date(year, monthIndex, 1));
    setView("calendar");
    setExpandedYear(null);
  };

  const handleYearClick = (year: number) => {
    setExpandedYear(expandedYear === year ? null : year);
  };

  const handleCaptionClick = () => {
    setExpandedYear(displayMonth.getFullYear());
    setView("yearMonth");
  };

  // ─── Year / Month picker view ───
  if (view === "yearMonth") {
    return (
      <div className="w-[216px] rounded-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2">
          <button
            type="button"
            onClick={() => {
              setView("calendar");
              setExpandedYear(null);
            }}
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-slate-500 hover:text-blue-600 transition-colors rounded-md px-1.5 py-0.5 hover:bg-blue-50"
          >
            <ChevronLeft className="size-3" />
            Back
          </button>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Select
          </span>
        </div>

        {/* Year list */}
        <div className="px-2 pb-2.5 max-h-[260px] overflow-y-auto space-y-2">
          {years.slice(0, 3).map((year) => (
            <div key={year}>
              <button
                type="button"
                onClick={() => handleYearClick(year)}
                className={`w-full text-left px-2 py-[5px] text-[11px] font-semibold tracking-wide rounded-md transition-colors border-b ${
                  expandedYear === year
                    ? "text-blue-600 border-blue-100"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50 border-slate-100"
                }`}
              >
                {year}
              </button>
              {expandedYear === year && (
                <>
                  <div className="border-b border-slate-100 mx-0.5 mt-1 mb-1.5" />
                  <div className="grid grid-cols-4 gap-[3px] px-0.5">
                    {MONTH_NAMES.map((month, i) => {
                      const disabled = isMonthDisabled(year, i);
                      const isActive =
                        displayMonth.getFullYear() === year &&
                        displayMonth.getMonth() === i;
                      const isCurrentMonth =
                        year === currentYear && i === currentMonthIdx;
                      return (
                        <button
                          type="button"
                          key={month}
                          disabled={disabled}
                          onClick={() => handleMonthSelect(year, i)}
                          className={`py-[4px] rounded-md text-[10px] font-medium transition-all ${
                            disabled
                              ? "text-slate-200 cursor-not-allowed"
                              : isActive
                                ? "bg-blue-500 text-white shadow-sm shadow-blue-200"
                                : isCurrentMonth
                                  ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200 hover:bg-blue-100"
                                  : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                          }`}
                        >
                          {month}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─── Calendar view ───
  return (
    <div
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (
          target.closest(".caption-clickable") ||
          target.classList.contains("caption-clickable")
        ) {
          e.stopPropagation();
          handleCaptionClick();
        }
      }}
    >
      <CalendarWidget
        mode="single"
        month={displayMonth}
        onMonthChange={setDisplayMonth}
        selected={selectedDate}
        onSelect={(date) => onChange(date ? format(date, "yyyy-MM-dd") : "")}
        disabled={{ before: today }}
        fromMonth={today}
        initialFocus
        className="rounded-xl p-2.5"
        classNames={{
          months: "flex flex-col gap-1",
          month: "flex flex-col gap-2",
          caption:
            "flex justify-center pt-0.5 pb-1 relative items-center w-full",
          caption_label:
            "caption-clickable text-xs font-semibold text-slate-800 tracking-wide uppercase cursor-pointer hover:text-blue-600 transition-colors",
          nav: "flex items-center gap-1",
          nav_button:
            "inline-flex items-center justify-center size-6 rounded-md bg-white text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors",
          nav_button_previous: "absolute left-0.5",
          nav_button_next: "absolute right-0.5",
          table: "w-full border-collapse",
          head_row: "flex",
          head_cell:
            "text-slate-400 w-7 text-[10px] font-semibold uppercase tracking-wider",
          row: "flex w-full mt-0.5",
          cell: "relative p-0 text-center text-xs focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-blue-50/60 [&:has([aria-selected])]:rounded-md",
          day: "inline-flex items-center justify-center size-7 p-0 font-normal rounded-md text-[11px] text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors aria-selected:opacity-100",
          day_selected:
            "!bg-blue-500 !text-white hover:!bg-blue-600 focus:!bg-blue-500 shadow-sm shadow-blue-200",
          day_today:
            "bg-blue-50 text-blue-600 font-semibold ring-1 ring-blue-200",
          day_outside: "text-slate-200 aria-selected:text-white",
          day_disabled:
            "text-red-300/70 cursor-not-allowed hover:!bg-transparent hover:!text-red-300/70",
          day_range_middle:
            "aria-selected:bg-blue-50 aria-selected:text-blue-700",
          day_hidden: "invisible",
        }}
      />
    </div>
  );
}
