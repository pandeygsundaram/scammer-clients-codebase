"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  label?: string;
  value: string;
  onChange: (date: string) => void;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
  align?: "left" | "right" | "auto";
  position?: "fixed" | "absolute";
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function DatePicker({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = "Select date",
  align = "auto",
  position = "fixed",
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(() => {
    if (value) return new Date(value + "T00:00:00");
    if (minDate) return new Date(minDate + "T00:00:00");
    return new Date();
  });

  // JM - Handle calender selecting previous date
  useEffect(() => {
    if (value) {
      setCurrentMonth(new Date(value + "T00:00:00"));
    }
  }, [value]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  const formatDate = (date: Date) => {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, "0");
    const d = date.getDate().toString().padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const formatDisplay = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const isDisabled = (date: Date) => {
    const s = formatDate(date);
    if (minDate && s < minDate) return true;
    if (maxDate && s > maxDate) return true;
    return false;
  };

  const isSelected = (date: Date) => value === formatDate(date);
  const isToday = (date: Date) => formatDate(date) === formatDate(new Date());

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setShowMonthPicker(false);
        setShowYearPicker(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  useEffect(() => {
  if (!isOpen) return;

  const handleScroll = (event: Event) => {
    const target = event.target as Node | null;

    // Do not close when scrolling inside the calendar itself
    // for example, while scrolling the year list.
    if (
      target &&
      calendarRef.current &&
      calendarRef.current.contains(target)
    ) {
      return;
    }

    setIsOpen(false);
    setShowMonthPicker(false);
    setShowYearPicker(false);
  };

  window.addEventListener("scroll", handleScroll, true);

  return () => {
    window.removeEventListener("scroll", handleScroll, true);
  };
}, [isOpen]);

  const getDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    for (let i = 0; i < first.getDay(); i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++)
      days.push(new Date(year, month, d));

    return days;
  };

  const years = Array.from({ length: 101 }, (_, i) => 1970 + i);
  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="relative w-full space-y-2" ref={containerRef}>
      {label && (
        <label className="text-sm font-medium text-zinc-700">{label}</label>
      )}

      <button
        type="button"
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-11 rounded-xl border border-zinc-200 bg-white px-3 mt-2
        flex items-center justify-between text-left transition-colors hover:border-zinc-300 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10"
      >
        <span className={value ? "text-zinc-900" : "text-zinc-400"}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <CalendarIcon className="h-4 w-4 text-zinc-400" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
          ref={calendarRef}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={cn(
              "z-[9999] bg-white rounded-xl shadow-2xl border border-slate-200 p-4 w-[340px]",
              position === "absolute" ? "absolute top-full left-0 mt-2" : "fixed"
            )}
            style={
              position === "absolute"
                ? undefined
                : {
                    top: buttonRef.current
                      ? buttonRef.current.getBoundingClientRect().bottom + 8
                      : 0,
                    left: buttonRef.current
                      ? (() => {
                          const rect = buttonRef.current.getBoundingClientRect();
                          if (align === "right") {
                            return rect.right - 340;
                          }
                          if (align === "auto" && typeof window !== "undefined") {
                            if (rect.left + 340 > window.innerWidth) {
                              return Math.max(8, rect.right - 340);
                            }
                          }
                          return rect.left;
                        })()
                      : 0,
                  }
            }
          >
            {/* HEADER */}
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() - 1,
                    ),
                  )
                }
                className="p-1.5 hover:bg-zinc-100 rounded-md"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {/* Month Toggle */}
                <button
                  onClick={() => {
                    setShowMonthPicker(!showMonthPicker);
                    setShowYearPicker(false);
                  }}
                  className="text-sm font-semibold flex items-center gap-1"
                >
                  {MONTHS[currentMonth.getMonth()]}
                  <ChevronDown className="h-3 w-3" />
                </button>

                {/* Year Toggle */}
                <button
                  onClick={() => {
                    setShowYearPicker(!showYearPicker);
                    setShowMonthPicker(false);
                  }}
                  className="text-sm font-semibold flex items-center gap-1"
                >
                  {currentMonth.getFullYear()}
                  <ChevronDown className="h-3 w-3" />
                </button>
              </div>

              <button
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() + 1,
                    ),
                  )
                }
                className="p-1.5 hover:bg-zinc-100 rounded-md"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* CALENDAR BODY */}
            <div className="relative">
              {/* DAYS VIEW */}
              {!showMonthPicker && !showYearPicker && (
                <>
                  <div className="grid grid-cols-7 text-xs text-zinc-500 mb-1">
                    {weekDays.map((d) => (
                      <div key={d} className="text-center py-1">
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {getDays(currentMonth).map((date, i) => {
                      if (!date) return <div key={i} />;

                      const disabled = isDisabled(date);
                      const selected = isSelected(date);

                      return (
                        <button
                          key={i}
                          disabled={disabled}
                          onClick={() => {
                            if (disabled) return;
                            onChange(formatDate(date));
                            setIsOpen(false);
                          }}
                          className={cn(
                            "h-9 text-sm rounded-md",
                            disabled ? "text-zinc-300" : "hover:bg-zinc-100",
                            !selected &&
                              !disabled &&
                              isToday(date) &&
                              "border border-[#007FFF] text-[#007FFF] font-semibold",
                            selected && "bg-[#007FFF] text-white",
                          )}
                        >
                          {date.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* MONTH PICKER */}
              {showMonthPicker && (
                <div className="grid grid-cols-3 gap-2">
                  {MONTHS.map((m, i) => (
                    <button
                      key={m}
                      onClick={() => {
                        setCurrentMonth(
                          new Date(currentMonth.getFullYear(), i),
                        );
                        setShowMonthPicker(false);
                      }}
                      className={cn(
                        "py-2 text-sm rounded-md hover:bg-zinc-100",
                        i === currentMonth.getMonth() &&
                          "bg-[#007FFF] text-white",
                      )}
                    >
                      {m.slice(0, 3)}
                    </button>
                  ))}
                </div>
              )}

              {/* YEAR PICKER */}
              {showYearPicker && (
                <div className="grid grid-cols-4 gap-2 max-h-[220px] overflow-y-auto">
                  {years.map((y) => (
                    <button
                      key={y}
                      onClick={() => {
                        setCurrentMonth(new Date(y, currentMonth.getMonth()));
                        setShowYearPicker(false);
                      }}
                      className={cn(
                        "py-2 text-sm rounded-md hover:bg-zinc-100",
                        y === currentMonth.getFullYear() &&
                          "bg-[#007FFF] text-white",
                      )}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
