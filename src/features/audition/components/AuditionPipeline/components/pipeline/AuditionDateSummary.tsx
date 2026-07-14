import { formatTimelineDate, parseApiDate } from "../../domain/application-utils";

export type AuditionDetails = {
  audition_start_date?: string | null;
  audition_end_date?: string | null;
  callback_date?: string | null;
};

type AuditionDateSummaryProps = {
  auditionDetails?: AuditionDetails | null;
};

function DateValue({
  label,
  value,
  highlight = false,
  bordered = false,
}: {
  label: string;
  value?: string | null;
  highlight?: boolean;
  bordered?: boolean;
}) {
  const formattedDate = formatTimelineDate(parseApiDate(value));

  return (
    <div
      className={
        bordered ? "border-r border-slate-200 pr-3 text-center" : "text-center"
      }
    >
      <p className="text-[8px] font-semibold uppercase text-slate-400">
        {label}
      </p>
      <p
        className={
          highlight
            ? "mt-1 text-[13px] font-bold text-emerald-700"
            : "mt-1 text-[13px] font-bold text-slate-900"
        }
      >
        {formattedDate.day}
      </p>
      <p className="text-[9px] text-slate-400">{formattedDate.year}</p>
    </div>
  );
}

export function AuditionDateSummary({
  auditionDetails,
}: AuditionDateSummaryProps) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr_1fr] items-center rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <DateValue
        label="Start Date"
        value={auditionDetails?.audition_start_date}
      />

      <div className="flex items-center gap-2 px-2" aria-hidden>
        <span className="h-px w-5 bg-slate-200" />
        <span className="h-px w-5 bg-slate-200" />
      </div>

      <DateValue
        label="End Date"
        value={auditionDetails?.audition_end_date}
        bordered
      />

      <DateValue
        label="Callback"
        value={auditionDetails?.callback_date}
        highlight
      />
    </div>
  );
}
