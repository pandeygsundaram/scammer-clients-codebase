import {
  DeadlineItem,
  LEAD_TIME_OPTIONS,
  LeadTime,
} from "@/lib/api/bookingDeadline";

import { formatLeadLabel } from "./bookingDeadline.utils";

type SameDeadlineFormProps = {
  deadline: DeadlineItem[];
  onLeadTimeChange: (value: string) => void;
  onCutoffTimeChange: (value: string) => void;
};

export function SameDeadlineForm({
  deadline,
  onLeadTimeChange,
  onCutoffTimeChange,
}: SameDeadlineFormProps) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      <div>
        <label className="mb-2 block text-[14px] font-[500] text-[#314158]">
          Lead Time
        </label>

        <select
          value={deadline[0]?.lead_time}
          onChange={(e) => onLeadTimeChange(e.target.value as LeadTime)}
          className="h-10 w-full rounded-[8px] bg-[#F1F5F9] text-[#0A0A0A] font-[400] px-3 text-[14px] outline-none"
        >
          {LEAD_TIME_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {formatLeadLabel(option.value)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-[14px] font-[500] text-[#314158]">
          Cutoff Time
        </label>

        <input
          type="time"
          value={deadline[0]?.cutoff_time}
          onChange={(e) => onCutoffTimeChange(e.target.value)}
          className="h-10 w-full rounded-[8px] bg-[#F1F5F9] text-[#0A0A0A] font-[400] px-3 text-[14px] outline-none"
        />
      </div>
    </div>
  );
}