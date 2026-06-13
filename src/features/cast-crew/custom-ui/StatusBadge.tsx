import { Check } from "lucide-react";

export function StatusBadge({ completed }: { completed: boolean }) {
  return completed ? (
    <span className="ml-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
      <Check className="h-3 w-3" strokeWidth={3} />
      Completed
    </span>
  ) : (
    <span className="ml-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Pending
    </span>
  );
}
