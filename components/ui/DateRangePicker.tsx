"use client";

import { useState } from "react";
import { DayPicker, DateRange } from "react-day-picker";
import { format } from "date-fns";
import { Calendar } from "lucide-react";
import "react-day-picker/dist/style.css";

interface DateRangePickerProps {
  value: { start: string; end: string };
  onChange: (range: { start: string; end: string }) => void;
  minDate?: string;
}

export default function DateRangePicker({
  value,
  onChange,
  minDate,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: value.start ? new Date(value.start) : undefined,
    to: value.end ? new Date(value.end) : undefined,
  });

  const handleSelect = (range: DateRange | undefined) => {
    setSelectedRange(range);
    if (range?.from && range?.to) {
      onChange({
        start: format(range.from, "yyyy-MM-dd"),
        end: format(range.to, "yyyy-MM-dd"),
      });
      setIsOpen(false);
    }
  };

  const displayText =
    selectedRange?.from && selectedRange?.to
      ? `${format(selectedRange.from, "MMM dd, yyyy")} - ${format(
        selectedRange.to,
        "MMM dd, yyyy"
      )}`
      : "Select date range";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-purple-500"
      >
        <Calendar className="w-5 h-5 text-gray-400" />
        <span className="font-medium text-gray-900 dark:text-white">
          {displayText}
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 z-50 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-purple-300 dark:border-purple-700 p-4">
            <DayPicker
              mode="range"
              selected={selectedRange}
              onSelect={handleSelect}
              numberOfMonths={2}
              className="rdp-custom"
              fromDate={minDate ? new Date(minDate) : undefined}
            />
          </div>
        </>
      )}

      <style jsx global>{`
        .rdp-custom {
          --rdp-cell-size: 40px;
          --rdp-accent-color: #8b5cf6;
          --rdp-background-color: #f3e8ff;
        }

        .rdp-custom .rdp-months {
          display: flex;
          gap: 1.5rem;
        }

        .rdp-custom .rdp-caption {
          display: flex;
          justify-content: center;
          padding: 0.5rem;
          font-weight: 700;
          font-size: 0.95rem;
        }

        .rdp-custom .rdp-head_cell {
          font-weight: 700;
          font-size: 0.8rem;
          color: #6b7280;
          padding: 0.5rem;
        }

        .rdp-custom .rdp-cell {
          padding: 0.25rem;
        }

        .rdp-custom .rdp-day {
          border-radius: 0.5rem;
          font-weight: 500;
          transition: all 0.2s;
        }

        .rdp-custom .rdp-day:hover {
          background-color: #f3e8ff !important;
          transform: scale(1.05);
        }

        .rdp-custom .rdp-day_selected {
          background-color: #8b5cf6 !important;
          color: white !important;
          font-weight: bold;
        }

        .rdp-custom .rdp-day_range_start,
        .rdp-custom .rdp-day_range_end {
          background-color: #7c3aed !important;
        }

        .rdp-custom .rdp-day_range_middle {
          background-color: #f3e8ff !important;
          color: #6b21a8 !important;
        }

        .dark .rdp-custom {
          --rdp-background-color: rgba(139, 92, 246, 0.2);
        }

        .dark .rdp-custom .rdp-day_range_middle {
          background-color: rgba(139, 92, 246, 0.2) !important;
          color: #c4b5fd !important;
        }

        .dark .rdp-custom .rdp-head_cell {
          color: #9ca3af;
        }

        .rdp-custom .rdp-nav_button {
          width: 2rem;
          height: 2rem;
          border-radius: 0.5rem;
          transition: all 0.2s;
        }

        .rdp-custom .rdp-nav_button:hover {
          background-color: #f3e8ff;
        }

        .dark .rdp-custom .rdp-nav_button:hover {
          background-color: rgba(139, 92, 246, 0.2);
        }
      `}</style>
    </div>
  );
}
