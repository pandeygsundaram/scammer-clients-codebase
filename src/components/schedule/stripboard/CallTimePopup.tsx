"use client";

import { useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X, Plus } from "lucide-react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, isSameMonth } from "date-fns";
import type { StripboardDay } from "@/store/useStripBoardStore";

interface Props {
  day: StripboardDay;
  onSelectDate?: (date: string) => void;
  onAddCustomCallSheet: (sheet: { name: string; from_time: string; to_time: string }) => void;
  onClose: () => void;
}

export default function CallTimePopup({ day, onSelectDate, onAddCustomCallSheet, onClose }: Props) {
  const initialDate = day.date ? new Date(day.date) : new Date();
  const [viewMonth, setViewMonth] = useState(initialDate);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customFormPosition, setCustomFormPosition] = useState<{ left?: string; right?: string; top: number }>({ left: "100%", top: 8 });
  const [customName, setCustomName] = useState("");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const selectedDate = day.date ? new Date(day.date) : initialDate;

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDow = getDay(monthStart); // 0=Sun
  const blanksBefore = Array(startDow).fill(null);

  const enabledCount = day.call_sheets?.length ?? 0;

  const handleOpenCustomForm = (event: MouseEvent<HTMLButtonElement>) => {
    const panelWidth = 372;
    const panelHeight = 190;
    const gap = 2;
    const overlap = 6;
    const rect = event.currentTarget.getBoundingClientRect();
    const openRight = rect.right - overlap + gap + panelWidth <= window.innerWidth - 8;
    const desiredTop = rect.top - 24;
    const clampedTop = Math.max(8, Math.min(desiredTop, window.innerHeight - panelHeight - 8));

    if (openRight) {
      setCustomFormPosition({ left: `calc(100% - ${overlap - gap}px)`, top: clampedTop - rect.top });
    } else {
      setCustomFormPosition({ right: `calc(100% - ${overlap - gap}px)`, top: clampedTop - rect.top });
    }
    setShowCustomForm(true);
  };

  const handleAddCustomCallSheet = () => {
    const name = customName.trim() || "Custom Call Sheet";
    onAddCustomCallSheet({
      name,
      from_time: customStart,
      to_time: customEnd,
    });
    setCustomName("");
    setCustomStart("");
    setCustomEnd("");
    setShowCustomForm(false);
  };

  return (
    <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 flex overflow-visible" style={{ width: 520 }}>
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
                type="button"
                onClick={() => onSelectDate?.(format(d, "yyyy-MM-dd"))}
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
      <div className="relative w-[220px] p-4 flex flex-col gap-3">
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
          {(day.call_sheets ?? []).map((cs) => (
            <div
              key={cs.id}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border-2 border-blue-400 bg-blue-50"
            >
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded flex items-center justify-center border-2 border-blue-500 bg-blue-500">
                  <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-blue-700">{cs.name}</span>
              </div>
              <span className="text-[11px] font-medium text-blue-500">
                {cs.from_time?.slice(0, 5)}–{cs.to_time?.slice(0, 5)}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={handleOpenCustomForm}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 border border-dashed border-gray-200 rounded-xl px-3 py-2 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Custom Call Sheet
        </button>

        <p className="text-[10px] text-gray-400 mt-auto">Adjusts Call Sheet times automatically</p>

        {showCustomForm && (
          <div
            className="absolute z-30 flex flex-col items-start p-[6px_10px] rounded-md shadow-lg border border-[#E2E8F0] bg-white"
            style={{
              width: 372,
              height: 190,
              top: customFormPosition.top,
              left: customFormPosition.left,
              right: customFormPosition.right,
            }}
          >
            <span className="text-[15px] leading-5 text-[#90A1B9] font-extrabold uppercase tracking-[1.2px] mb-2">
              Custom Call Sheet
            </span>
            <div className="ml-7 w-[320px]">
              <input
                placeholder="Name (e.g. Split Shift)"
                value={customName}
                onChange={(event) => setCustomName(event.target.value)}
                className="w-full h-9 rounded-[8px] border border-[#E2E8F0] px-5 text-[12px] leading-4 font-medium text-[#90A1B9] placeholder:text-[#90A1B9] outline-none"
              />
              <div className="flex gap-8 mt-2">
                <div className="w-36">
                  <span className="block text-[9px] leading-[14px] text-[#6B7280] font-medium uppercase tracking-[0.45px] mb-0.5">Start</span>
                  <input
                    type="time"
                    value={customStart}
                    onChange={(event) => setCustomStart(event.target.value)}
                    className="w-full h-8 rounded-[8px] border border-[#E2E8F0] px-3 text-[12px] text-[#64748B] outline-none"
                  />
                </div>
                <div className="w-36">
                  <span className="block text-[9px] leading-[14px] text-[#6B7280] font-medium uppercase tracking-[0.45px] mb-0.5">End</span>
                  <input
                    type="time"
                    value={customEnd}
                    onChange={(event) => setCustomEnd(event.target.value)}
                    className="w-full h-8 rounded-[8px] border border-[#E2E8F0] px-3 text-[12px] text-[#64748B] outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="w-[352px] grid grid-cols-[1fr_92px] gap-5 mt-3">
              <button
                type="button"
                onClick={handleAddCustomCallSheet}
                className="h-10 rounded-[8px] bg-[#8FADEB] text-white text-[12px] font-semibold"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="h-10 rounded-[8px] border border-[#CBD5E1] text-[#7D93B3] text-[12px] font-semibold"
              >
                Back
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Close */}
      <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 cursor-pointer">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
