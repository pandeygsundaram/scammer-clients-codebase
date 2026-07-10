"use client";

import { useMemo, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, format, getDay, getDaysInMonth, startOfMonth } from "date-fns";

export type AvailabilityStatus = "available" | "tentative" | "booked" | "leave";

export interface DayAvailability {
  total_bookings?: number;
  total_amount?: number;
  is_available?: boolean;
  events?: unknown[];
}

interface AvailabilityCalendarPopupProps {
  open: boolean;
  anchor: { left: number; top: number } | null;
  talent: {
    id: string;
    name: string;
    role: string;
    image?: string | null;
    availability?: Record<string, DayAvailability>;
  } | null;
  initialMonthOffset?: number;
  onClose: () => void;
}

export function getAvailabilityStatus(date: Date, info?: DayAvailability): AvailabilityStatus {
  // Sunday-as-leave is only a fallback for dates the backend has no data for —
  // if the backend returns an explicit is_available for this date (e.g. a
  // weekend shoot), that always wins.
  if (!info) return date.getDay() === 0 ? "leave" : "available";
  if (info.is_available === false) return "booked";
  return "available";
}

export function statusClasses(status: AvailabilityStatus) {
  if (status === "available") return "bg-[#10b981] text-white";
  if (status === "tentative") return "bg-[#f59e0b] text-white";
  if (status === "booked") return "bg-[#f43f5e] text-white";
  return "bg-[#71717a] text-white";
}

export const AVAILABILITY_LEGEND: { status: AvailabilityStatus; label: string; dot: string }[] = [
  { status: "available", label: "Available", dot: "bg-[#10b981]" },
  { status: "tentative", label: "Tentative", dot: "bg-[#f59e0b]" },
  { status: "booked", label: "Booked", dot: "bg-[#f43f5e]" },
  { status: "leave", label: "On Leave", dot: "bg-[#71717a]" },
];

export default function AvailabilityCalendarPopup({
  open,
  anchor,
  talent,
  initialMonthOffset = 0,
  onClose,
}: AvailabilityCalendarPopupProps) {
  const [monthOffset, setMonthOffset] = useState(initialMonthOffset);

  const popup = useMemo(() => {
    if (!anchor) return { left: 0, top: 0 };
    const width = 236;
    const height = 442;
    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 720;
    // Prefer opening to the LEFT of the icon so we don't cover the row calendar strip.
    const preferredLeft = anchor.left - width - 14;
    const fallbackRight = anchor.left + 14;
    const leftCandidate =
      preferredLeft >= 12
        ? preferredLeft
        : (fallbackRight + width <= vw - 12 ? fallbackRight : 12);
    const left = Math.max(12, Math.min(leftCandidate, vw - width - 12));
    const top = Math.max(12, Math.min(anchor.top + 10, vh - height - 12));
    return { left, top };
  }, [anchor]);

  const baseMonth = addMonths(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    monthOffset
  );
  const monthStart = startOfMonth(baseMonth);
  const daysInMonth = getDaysInMonth(baseMonth);
  const startWeekday = getDay(monthStart);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const leading = Array.from({ length: startWeekday }, (_, i) => `lead-${i}`);

  const counts = days.reduce(
    (acc, d) => {
      const date = new Date(baseMonth.getFullYear(), baseMonth.getMonth(), d);
      const dateStr = format(date, "yyyy-MM-dd");
      const s = getAvailabilityStatus(date, talent?.availability?.[dateStr]);
      acc[s] += 1;
      return acc;
    },
    { available: 0, tentative: 0, booked: 0, leave: 0 }
  );

  if (!open || !talent || !anchor) return null;

  return (
    <>
      <button className="fixed inset-0 z-[80] cursor-default" onClick={onClose} aria-label="Close calendar popup" />
      <div
        className="fixed z-[90] flex flex-col rounded-2xl shadow-2xl border border-zinc-200/80 overflow-hidden bg-white"
        style={{ left: popup.left, top: popup.top, width: 236 }}
      >
        <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-zinc-100 flex-shrink-0">
          <button
            className="h-7 w-7 rounded-full bg-zinc-50 hover:bg-zinc-100 flex items-center justify-center transition-colors border border-zinc-200/50"
            title="Previous month"
            onClick={() => setMonthOffset((m) => m - 1)}
          >
            <ChevronLeft className="h-4 w-4 text-zinc-500" />
          </button>
          <div className="flex items-center gap-1 select-none">
            <span className="text-[32px]"></span>
            <span className="text-[14px] font-bold text-zinc-900">{format(baseMonth, "MMM")}</span>
            <span className="text-[11px] text-zinc-400 font-semibold tracking-tight">{format(baseMonth, "yyyy")}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              className="h-7 w-7 rounded-full bg-zinc-50 hover:bg-zinc-100 flex items-center justify-center transition-colors border border-zinc-200/50"
              title="Next month"
              onClick={() => setMonthOffset((m) => m + 1)}
            >
              <ChevronRight className="h-4 w-4 text-zinc-500" />
            </button>
            <button
              className="h-7 w-7 rounded-full bg-zinc-50 hover:bg-red-50 text-zinc-500 hover:text-red-600 flex items-center justify-center transition-colors ml-0.5 border border-zinc-200/50"
              title="Close"
              onClick={onClose}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 px-3.5 py-2.5 bg-zinc-50/50 border-b border-zinc-100 flex-shrink-0">
          <div className="h-8 w-8 rounded-full overflow-hidden ring-2 ring-white shadow-sm flex-shrink-0 bg-zinc-100">
            {talent.image ? (
              <img src={talent.image} alt={talent.name} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-[10px] font-bold text-zinc-500">
                {talent.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-zinc-800 truncate leading-tight">{talent.name}</p>
            <p className="text-[10px] text-zinc-500 font-medium">{talent.role}</p>
          </div>
        </div>

        <div className="px-3 pt-2 pb-1.5 flex-1">
          <div className="grid grid-cols-7 mb-1">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
              <div key={`${d}-${idx}`} className="flex items-center justify-center h-5">
                <span className={`text-[9px] font-bold tracking-wider ${idx === 0 || idx === 6 ? "text-zinc-400" : "text-zinc-500"}`}>{d}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {leading.map((k) => <div key={k} />)}
            {days.map((d) => {
              const date = new Date(baseMonth.getFullYear(), baseMonth.getMonth(), d);
              const dateStr = format(date, "yyyy-MM-dd");
              const status = getAvailabilityStatus(date, talent.availability?.[dateStr]);
              return (
                <div
                  key={d}
                  title={`${format(baseMonth, "MMM")} ${d}, ${format(baseMonth, "yyyy")} — ${status}`}
                  className={`aspect-square rounded-md flex items-center justify-center text-[10px] font-bold select-none cursor-default transition-all relative shadow-sm ${statusClasses(status)}`}
                >
                  {d}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-2 px-3 py-2.5 border-t border-zinc-100 bg-zinc-50/80 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-[2px] bg-[#10b981] flex-shrink-0" />
            <span className="text-[9px] text-zinc-600 font-bold tabular-nums">{counts.available} Available</span>
          </div>
          <div className="flex items-center gap-1.5 border-l border-zinc-200 pl-2">
            <div className="w-2 h-2 rounded-[2px] bg-[#f59e0b] flex-shrink-0" />
            <span className="text-[9px] text-zinc-600 font-bold tabular-nums">{counts.tentative} Tentative</span>
          </div>
          <div className="flex items-center gap-1.5 pt-0.5">
            <div className="w-2 h-2 rounded-[2px] bg-[#f43f5e] flex-shrink-0" />
            <span className="text-[9px] text-zinc-600 font-bold tabular-nums">{counts.booked} Booked</span>
          </div>
          <div className="flex items-center gap-1.5 border-l border-zinc-200 pl-2 pt-0.5">
            <div className="w-2 h-2 rounded-[2px] bg-[#71717a] flex-shrink-0" />
            <span className="text-[9px] text-zinc-600 font-bold tabular-nums">{counts.leave} On Leave</span>
          </div>
        </div>
      </div>
    </>
  );
}
