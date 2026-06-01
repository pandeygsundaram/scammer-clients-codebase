"use client";

import { format, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Printer, X } from "lucide-react";

interface CallSheetHeaderProps {
  date: string;
  dayIndex: number;
  totalDays: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function CallSheetHeader({ date, dayIndex, totalDays, onClose, onPrev, onNext }: CallSheetHeaderProps) {
  return (
    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
      <div>
        <h2 className="text-lg font-bold uppercase tracking-wide text-gray-900">Shooting Schedule Preview</h2>
        <p className="text-xs text-gray-500 font-medium mt-0.5">
          {format(parseISO(date), "EEEE, MMMM d, yyyy")} · Day {dayIndex} of {totalDays}
        </p>
      </div>
      <div className="flex items-center gap-2 mr-8">
        <div className="flex items-center border border-gray-300 rounded bg-white">
          <button
            onClick={onPrev}
            disabled={dayIndex <= 1}
            className="p-1.5 hover:bg-gray-100 disabled:opacity-30 border-r border-gray-200 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="px-3 text-xs font-bold uppercase w-28 text-center">Day {dayIndex}</div>
          <button
            onClick={onNext}
            disabled={dayIndex >= totalDays}
            className="p-1.5 hover:bg-gray-100 disabled:opacity-30 border-l border-gray-200 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <button onClick={() => window.print()} className="p-2 text-gray-600 hover:bg-gray-100 rounded border border-gray-300 cursor-pointer">
          <Printer className="w-4 h-4" />
        </button>
        <button onClick={onClose} className="p-2 text-gray-600 hover:bg-gray-100 rounded border border-gray-300 cursor-pointer">
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>
    </div>
  );
}
