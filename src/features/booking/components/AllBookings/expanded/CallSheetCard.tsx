"use client";

import { Clapperboard, Sun, Sunset, Moon, Clock } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { BookingCallSheet, BookingShift } from "../../../lib/utils/types";

const SHIFT_META: Record<BookingShift["kind"], { icon: LucideIcon; color: string; bg: string }> = {
  day: { icon: Sun, color: "text-amber-500", bg: "bg-amber-50" },
  afternoon: { icon: Sunset, color: "text-orange-500", bg: "bg-orange-50" },
  night: { icon: Moon, color: "text-indigo-500", bg: "bg-indigo-50" },
};

const COUNT_LABEL = ["", "Single", "Double", "Triple"];

function countLabel(n: number): string {
  return COUNT_LABEL[n] ?? `${n} shifts`;
}

function Header({ count, dayNumber }: { count: number; dayNumber?: number }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Clapperboard className="h-3.5 w-3.5 text-gray-400" />
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Call Sheet</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-600">
          {countLabel(count)}
        </span>
        {dayNumber != null && (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
            Day {dayNumber}
          </span>
        )}
      </div>
    </div>
  );
}

function ShiftRow({ shift, hours }: { shift: BookingShift; hours?: string }) {
  const meta = SHIFT_META[shift.kind];
  const Icon = meta.icon;
  return (
    <div className="flex flex-1 items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.bg}`}>
          <Icon className={`h-4 w-4 ${meta.color}`} />
        </span>
        <div>
          <div className="text-sm font-semibold text-[#202224]">{shift.name}</div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="h-3 w-3" />
            {shift.from} - {shift.to}
          </div>
        </div>
      </div>
      {hours && (
        <div className="text-right">
          <div className="text-sm font-bold text-orange-500">{hours.split(" ")[0]}</div>
          <div className="text-[10px] uppercase text-orange-400">hrs</div>
        </div>
      )}
    </div>
  );
}

/**
 * Call sheet attached to a booking. Follows docs/booking-design-reference.md:
 *  - Full-day  -> indigo card with Report / Wrap / Report-To.
 *  - Shift(s)  -> Single/Double/Triple + Day N chips over a divided shift row.
 */
export function CallSheetCard({ callsheet }: { callsheet: BookingCallSheet }) {
  const isFullDay = !!(callsheet.report_time || callsheet.wrap_time);

  if (isFullDay) {
    return (
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-semibold text-blue-600">
              Call Sheet{callsheet.label ? ` - ${callsheet.label}` : ""}
            </span>
          </div>
          {callsheet.day_number != null && (
            <span className="rounded-full bg-white/70 px-2 py-0.5 text-[11px] font-medium text-gray-500">
              Day {callsheet.day_number}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-gray-400">Report</div>
            <div className="text-sm font-medium text-[#202224]">{callsheet.report_time}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400">Wrap</div>
            <div className="text-sm font-medium text-[#202224]">{callsheet.wrap_time}</div>
          </div>
        </div>
        {callsheet.report_to && (
          <div className="mt-3">
            <div className="text-xs text-gray-400">Report To</div>
            <div className="text-sm text-[#202224]">{callsheet.report_to}</div>
          </div>
        )}
      </div>
    );
  }

  const count = callsheet.shifts.length;
  const single = count <= 1;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <Header count={count} dayNumber={callsheet.day_number} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-0">
        {callsheet.shifts.map((shift, i) => (
          <div key={i} className="flex flex-1 sm:px-4 sm:first:pl-0 sm:last:pr-0 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-gray-100">
            <ShiftRow shift={shift} hours={single ? callsheet.hours : undefined} />
          </div>
        ))}
      </div>
    </div>
  );
}
