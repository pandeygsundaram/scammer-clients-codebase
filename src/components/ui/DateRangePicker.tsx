// components/ui/DateRangePicker.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface DateRange {
  start: string;
  end: string;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  minDate?: string;
}

export default function DateRangePicker({
  value,
  onChange,
  minDate,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  // Date-only values must be handled in local time. Using toISOString() here
  // converts local midnight to UTC and can move the date one day backwards.
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const parseLocalDate = (dateString: string): Date => {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const today = minDate || formatDate(new Date());

  // Get month names
  const getMonthName = (date: Date) => {
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  // Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  // Navigate months
  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1),
    );
  };

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1),
    );
  };

  // Check if date is disabled
  const isDateDisabled = (date: Date): boolean => {
    const dateStr = formatDate(date);
    return dateStr < today;
  };

  // Check if date is in range
  const isDateInRange = (date: Date): boolean => {
    if (!value.start || !value.end) return false;
    const dateStr = formatDate(date);
    return dateStr >= value.start && dateStr <= value.end;
  };

  // Check if date is start or end
  const isStartDate = (date: Date): boolean => {
    if (!value.start) return false;
    return formatDate(date) === value.start;
  };

  const isEndDate = (date: Date): boolean => {
    if (!value.end) return false;
    return formatDate(date) === value.end;
  };

  // Check if date is in hover range
  const isDateInHoverRange = (date: Date): boolean => {
    if (!value.start || !hoveredDate || value.end) return false;
    const dateStr = formatDate(date);
    return dateStr > value.start && dateStr <= hoveredDate;
  };

  // Handle date click
  const handleDateClick = (date: Date) => {
    if (isDateDisabled(date)) return;

    const dateStr = formatDate(date);

    if (!value.start || (value.start && value.end)) {
      // Start new selection
      onChange({ start: dateStr, end: "" });
    } else {
      // Complete selection
      if (dateStr < value.start) {
        // If clicked date is before start, swap them
        onChange({ start: dateStr, end: value.start });
      } else {
        onChange({ start: value.start, end: dateStr });
      }
      // Don't close automatically - wait for Apply button
    }
  };

  // Format display value
  const getDisplayValue = (): string => {
    if (!value.start) return "Select date range";
    if (!value.end)
      return parseLocalDate(value.start).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

    const startDate = parseLocalDate(value.start);
    const endDate = parseLocalDate(value.end);

    return `${startDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} - ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  // Get next month
  const getNextMonth = () => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1);
  };

  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="relative ">
      {/* Input Field */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-2 py-2 bg-gray-50 border border-gray-200 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 flex items-center gap-3"
      >
        <Calendar className="w-5 h-5 text-gray-400" />
        <span className={value.start ? "text-gray-900" : "text-gray-400"}>
          {getDisplayValue()}
        </span>
      </button>

      {/* Calendar Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop - allows scrolling */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
              style={{ pointerEvents: "none" }}
            >
              <div
                className="absolute inset-0"
                style={{ pointerEvents: "auto" }}
                onClick={() => setIsOpen(false)}
              />
            </div>

            {/* Calendar */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute top-full left-2/3 -translate-x-1/2 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 z-20 p-4"
              style={{ pointerEvents: "auto" }}
            >
              {/* Two Month View */}
              <div className="flex gap-3">
                {/* First Month */}
                <div className="w-72">
                  <div className="flex items-center justify-between mb-3">
                    <button
                      type="button"
                      onClick={prevMonth}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {getMonthName(currentMonth)}
                    </h3>
                    <div className="w-7" /> {/* Spacer */}
                  </div>

                  <div className="grid grid-cols-7 gap-0.5 mb-1">
                    {weekDays.map((day) => (
                      <div
                        key={day}
                        className="text-center text-xs font-medium text-gray-500 py-1.5"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-0.5">
                    {getDaysInMonth(currentMonth).map((date, index) => {
                      if (!date) {
                        return <div key={`empty-${index}`} />;
                      }

                      const disabled = isDateDisabled(date);
                      const inRange = isDateInRange(date);
                      const inHoverRange = isDateInHoverRange(date);
                      const isStart = isStartDate(date);
                      const isEnd = isEndDate(date);

                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleDateClick(date)}
                          onMouseEnter={() =>
                            !disabled && setHoveredDate(formatDate(date))
                          }
                          onMouseLeave={() => setHoveredDate(null)}
                          disabled={disabled}
                          className={`
                            relative h-9 text-xs font-medium rounded-md transition-all
                            ${disabled ? "text-gray-300 cursor-not-allowed" : "text-gray-900 cursor-pointer"}
                            ${isStart || isEnd ? "bg-gray-900 text-white hover:bg-gray-800" : ""}
                            ${inRange && !isStart && !isEnd ? "bg-gray-200" : ""}
                            ${inHoverRange && !isStart ? "bg-gray-100" : ""}
                            ${!disabled && !inRange && !inHoverRange && !isStart && !isEnd ? "hover:bg-gray-100" : ""}
                          `}
                        >
                          {date.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Second Month */}
                <div className="w-72">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-7" /> {/* Spacer */}
                    <h3 className="text-sm font-semibold text-gray-900">
                      {getMonthName(getNextMonth())}
                    </h3>
                    <button
                      type="button"
                      onClick={nextMonth}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-0.5 mb-1">
                    {weekDays.map((day) => (
                      <div
                        key={day}
                        className="text-center text-xs font-medium text-gray-500 py-1.5"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-0.5">
                    {getDaysInMonth(getNextMonth()).map((date, index) => {
                      if (!date) {
                        return <div key={`empty-${index}`} />;
                      }

                      const disabled = isDateDisabled(date);
                      const inRange = isDateInRange(date);
                      const inHoverRange = isDateInHoverRange(date);
                      const isStart = isStartDate(date);
                      const isEnd = isEndDate(date);

                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleDateClick(date)}
                          onMouseEnter={() =>
                            !disabled && setHoveredDate(formatDate(date))
                          }
                          onMouseLeave={() => setHoveredDate(null)}
                          disabled={disabled}
                          className={`
                            relative h-9 text-xs font-medium rounded-md transition-all
                            ${disabled ? "text-gray-300 cursor-not-allowed" : "text-gray-900 cursor-pointer"}
                            ${isStart || isEnd ? "bg-gray-900 text-white hover:bg-gray-800" : ""}
                            ${inRange && !isStart && !isEnd ? "bg-gray-200" : ""}
                            ${inHoverRange && !isStart ? "bg-gray-100" : ""}
                            ${!disabled && !inRange && !inHoverRange && !isStart && !isEnd ? "hover:bg-gray-100" : ""}
                          `}
                        >
                          {date.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (value.start && value.end) {
                      setIsOpen(false);
                    }
                  }}
                  disabled={!value.start || !value.end}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    value.start && value.end
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
