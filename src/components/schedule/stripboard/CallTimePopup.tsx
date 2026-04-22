"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, X, Plus } from "lucide-react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, isSameMonth } from "date-fns";
import type { CallSheetBlock, ShootingDay } from "@/store/useStripBoardStore";

interface Props {
  day: ShootingDay;
  onToggleBlock: (blockId: string) => void;
  onClose: () => void;
}

export default function CallTimePopup({ day, onToggleBlock, onClose }: Props) {
  const [viewMonth, setViewMonth] = useState(new Date(day.date));
  const selectedDate = new Date(day.date);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDow = getDay(monthStart); // 0=Sun
  const blanksBefore = Array(startDow).fill(null);

  const enabledCount = day.callSheetBlocks.filter((b) => b.enabled).length;

  return (
    <div className="absolute z-50 top-full mt-1 right-0 bg-white rounded-2xl shadow-2xl border border-gray-100 flex overflow-hidden" style={{ width: 520 }}>
      {/* Calendar left */}
      <div className="flex-1 p-4 border-r border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setViewMonth((m) => subMonths(m, 1))} className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer">
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          </button>
          <span className="text-sm font-semibold text-gray-800">{format(viewMonth, "MMMM yyyy")}</span>
          <button onClick={() => setViewMonth((m) => addMonths(m, 1))} className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer">
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        {/* Day of week headers */}
        <div className="grid grid-cols-7 mb-1">
          {["Su","Mo","Tu","We","Th","Fr","Sa"].map((d) => (
            <div key={d} className="text-[11px] font-semibold text-gray-400 text-center py-1">{d}</div>
          ))}
        </div>
        {/* Days grid */}
        <div className="grid grid-cols-7 gap-y-0.5">
          {blanksBefore.map((_, i) => <div key={`b${i}`} />)}
          {daysInMonth.map((d) => {
            const isSelected = isSameDay(d, selectedDate);
            const isCurrentMonth = isSameMonth(d, viewMonth);
            return (
              <button
                key={d.toISOString()}
                className={`h-8 w-8 mx-auto flex items-center justify-center rounded-full text-sm font-medium transition cursor-pointer
                  ${isSelected ? "bg-gray-900 text-white" : "hover:bg-gray-100 text-gray-700"}
                  ${!isCurrentMonth ? "opacity-30" : ""}
                `}
              >
                {format(d, "d")}
              </button>
            );
          })}
        </div>
      </div>

      {/* Call Sheet Blocks right */}
      <div className="w-[220px] p-4 flex flex-col gap-3">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
            </svg>
            <span className="text-xs font-bold text-gray-700">Call Sheet Blocks</span>
          </div>
          <p className="text-[10px] text-gray-400">Select up to 3 per day · {enabledCount}/3 selected</p>
        </div>

        <div className="space-y-2">
          {day.callSheetBlocks.map((block) => (
            <button
              key={block.id}
              onClick={() => onToggleBlock(block.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border-2 transition cursor-pointer text-left ${
                block.enabled
                  ? "border-blue-400 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded flex items-center justify-center border-2 transition ${block.enabled ? "border-blue-500 bg-blue-500" : "border-gray-300"}`}>
                  {block.enabled && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className={`text-sm font-semibold ${block.enabled ? "text-blue-700" : "text-gray-700"}`}>
                  {block.type}
                </span>
              </div>
              <span className={`text-[11px] font-medium ${block.enabled ? "text-blue-500" : "text-gray-400"}`}>
                {block.startTime.replace(":00 ", "").toLowerCase()}–{block.endTime.replace(":00 ", "").toLowerCase()}
              </span>
            </button>
          ))}
        </div>

        <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 border border-dashed border-gray-200 rounded-xl px-3 py-2 transition cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          Add Custom Call Sheet
        </button>

        <p className="text-[10px] text-gray-400 mt-auto">Adjusts Call Sheet times automatically</p>
      </div>

      {/* Close */}
      <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 cursor-pointer">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
