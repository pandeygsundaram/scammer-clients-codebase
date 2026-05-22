import {
  DAYS_OF_WEEK,
  DayKey,
  DeadlineItem,
} from "@/lib/api/bookingDeadline";

import {
  formatLeadLabel,
  formatTime,
  getLeadDays,
  getSubmitByDay,
} from "./bookingDeadline.utils";

type BookingDeadlineSummaryProps = {
  deadlineMap: Record<DayKey, DeadlineItem>;
};

export function BookingDeadlineSummary({
  deadlineMap,
}: BookingDeadlineSummaryProps) {
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between border-b-2 border-[#0F172B] pb-2">
        <h3 className="text-[14px] font-[700] text-[#0F172B]">
          Booking Deadline
        </h3>
        <span className="text-[10px] font-[600] tracking-wider text-[#90A1B9]">
          ALL 7 DAYS
        </span>
      </div>

      <div className="mt-3 space-y-2">
        <div className="grid grid-cols-[1fr_2fr_1fr] px-3 text-[9px] font-[600] uppercase tracking-widest text-[#90A1B9]">
          <div>Edition Day</div>
          <div className="mr-6">Submit By</div>
          <div className="text-right">Lead Time</div>
        </div>

        {DAYS_OF_WEEK.map((day) => {
          const item = deadlineMap[day.key];
          const submitBy = getSubmitByDay(day.key, item.lead_time);
          const isLongLead = getLeadDays(item.lead_time) > 1;

          return (
            <div
              key={day.key}
              className="grid grid-cols-[1fr_2fr_1fr] items-center rounded-[10px] bg-[#F8FAFCB2] px-3 py-3 text-[13px]"
            >
              <div className="font-[600] text-[#1D293D]">{day.label}</div>

              <div className="font-[600] text-[#1D293D]">
                <span className="text-[#CAD5E2] mr-6">→</span>
                {submitBy.label}
                <span className="text-[#4880FF] font-[600] ml-2">
                  · {formatTime(item.cutoff_time)}
                </span>
              </div>

              <div className="text-right">
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-[700] ${
                    isLongLead
                      ? "bg-[#F0FDF4] text-[#008236] border border-[#DCFCE7]"
                      : "bg-[#EFF6FF] text-[#4880FF] border border-[#DBEAFE]"
                  }`}
                >
                  {formatLeadLabel(item.lead_time)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}