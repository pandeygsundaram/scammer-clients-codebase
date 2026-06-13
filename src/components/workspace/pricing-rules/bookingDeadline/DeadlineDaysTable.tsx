import {
  DAYS_OF_WEEK,
  DayKey,
  DeadlineItem,
  LEAD_TIME_OPTIONS,
} from "@/lib/api/bookingDeadline";

import { formatTime, getSubmitByDay } from "./bookingDeadline.utils";

type DeadlineDaysTableProps = {
  deadlineMap: Record<DayKey, DeadlineItem>;
  sameForAll: boolean;
  onUpdateDeadline: (
    dayKey: DayKey,
    field: "lead_time" | "cutoff_time",
    value: string,
  ) => void;
};

export function DeadlineDaysTable({
  deadlineMap,
  sameForAll,
  onUpdateDeadline,
}: DeadlineDaysTableProps) {
  return (
    <div className="mt-5 rounded-[14px] border border-[#DCE6F5] overflow-hidden">
      <div className="grid grid-cols-[1.2fr_0.8fr_1fr_1.4fr] bg-[#F8FAFC] px-4 py-3 text-[11px] font-[600] uppercase tracking-wide text-[#64748B]">
        <div>Publication Day</div>
        <div>Lead Time</div>
        <div>Time</div>
        <div className="text-right">Deadline Summary</div>
      </div>

      {DAYS_OF_WEEK.map((day) => {
        const item = deadlineMap[day.key];
        const submitBy = getSubmitByDay(day.key, item.lead_time);

        return (
          <div
            key={day.key}
            className="grid grid-cols-[1.2fr_0.8fr_1fr_1.4fr] items-center px-3 py-3 border-t border-[#EEF2F7]"
          >
            <div className="text-[15px] font-[600] text-[#172554]">
              {day.label}
            </div>

            <select
              value={item.lead_time}
              disabled={sameForAll && day.key !== "mon"}
              onChange={(e) =>
                onUpdateDeadline(day.key, "lead_time", e.target.value)
              }
              className="h-9 w-[74px] rounded-[8px] border border-[#DCE6F5] bg-[#F8FAFC] p-1 text-[13px] outline-none disabled:opacity-60"
            >
              {LEAD_TIME_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <input
              type="time"
              value={item.cutoff_time}
              disabled={sameForAll && day.key !== "mon"}
              onChange={(e) =>
                onUpdateDeadline(day.key, "cutoff_time", e.target.value)
              }
              className="h-9 w-[102px] rounded-[8px] gap-1 border border-[#DCE6F5] bg-[#F8FAFC] p-1 text-[13px] outline-none disabled:opacity-60"
            />

            <div className="text-right text-[13px] font-[600] text-[#172554]">
              {submitBy.label},{" "}
              <span className="text-[#4880FF]">
                {formatTime(item.cutoff_time)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}