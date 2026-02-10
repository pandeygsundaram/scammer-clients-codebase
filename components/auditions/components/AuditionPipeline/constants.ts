import type { ApplicationStatusValue } from "@/components/auditions/api/applicationListingApi";

export const STATUS_OPTIONS: { value: ApplicationStatusValue; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "shortlisted_1", label: "1st Shortlist" },
  { value: "shortlisted_2", label: "2nd Shortlist" },
  { value: "audition_scheduled", label: "Audition Scheduled" },
  { value: "negotiation_callback", label: "Negotiation & Callback" },
  { value: "selected", label: "Selected" },
  { value: "contracted", label: "Contracted" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
];

/** Display labels in order (for stats and column headers) */
export const PIPELINE_STAGE_LABELS = STATUS_OPTIONS.map((o) => o.label);

/** API status values in order */
export const PIPELINE_STAGE_VALUES: ApplicationStatusValue[] = STATUS_OPTIONS.map(
  (o) => o.value
);

export const STAGE_COLORS: Record<string, string> = {
  Pending: "bg-slate-50/50 border-slate-300",
  "1st Shortlist": "bg-slate-50/50 border-slate-300",
  "2nd Shortlist": "bg-slate-50/50 border-slate-300",
  "Audition Scheduled": "bg-slate-50/50 border-slate-300",
  "Negotiation & Callback": "bg-slate-50/50 border-slate-300",
  Selected: "bg-slate-50/50 border-slate-300",
  Contracted: "bg-slate-50/50 border-slate-300",
  Rejected: "bg-slate-50/50 border-slate-300",
  Withdrawn: "bg-slate-50/50 border-slate-300",
};

export const STAGE_ACCENTS: Record<string, string> = {
  Pending: "border-t-slate-500",
  "1st Shortlist": "border-t-fuchsia-500",
  "2nd Shortlist": "border-t-indigo-500",
  "Audition Scheduled": "border-t-purple-500",
  "Negotiation & Callback": "border-t-amber-500",
  Selected: "border-t-emerald-500",
  Contracted: "border-t-blue-500",
  Rejected: "border-t-rose-500",
  Withdrawn: "border-t-slate-400",
};

export function getLabelForStatus(value: ApplicationStatusValue | string): string {
  const opt = STATUS_OPTIONS.find((o) => o.value === value);
  return opt?.label ?? value;
}

export function getValueForLabel(label: string): ApplicationStatusValue | undefined {
  const opt = STATUS_OPTIONS.find((o) => o.label === label);
  return opt?.value;
}
