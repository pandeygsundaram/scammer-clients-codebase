import React from "react";
import { cn } from "@/lib/utils";
import type { CallSheet } from "@/components/budget/budgetTypes";

/** Format "HH:MM:SS" → "07AM", "06PM" etc. */
function fmtTime(t: string): string {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return m === 0 ? `${h}${suffix}` : `${h}:${mStr}${suffix}`;
}

type OperatorCallsheetSectionProps = {
  /** Full callSheets list from useBudgetStore — backend-driven */
  callSheets: CallSheet[];
  /** Active selected shift codes e.g. ["regular", "night"] */
  operatorShift: string[];
  setOperatorShift: React.Dispatch<React.SetStateAction<string[]>>;
  numOperators: number;
  operatorRate: number;
  /** Number of call sheets / billing quantity used for cost calculation */
  callSheetsCount: number;
  billingMode: string;
  isOperatorIncluded: boolean;
};

export const OperatorCallsheetSection: React.FC<OperatorCallsheetSectionProps> = ({
  callSheets,
  operatorShift,
  setOperatorShift,
  numOperators,
  operatorRate,
  callSheetsCount,
  billingMode,
  isOperatorIncluded,
}) => {
  const shiftsCount = operatorShift.length || 1;
  const operatorCost = callSheetsCount * numOperators * operatorRate * shiftsCount;

  // — Included banner —
  if (isOperatorIncluded) {
    return (
      <div className="bg-[#e8f8f0] text-[#0f8a5f] text-[10px] font-bold px-3 py-1.5 rounded-lg border border-[#d2eedf] flex items-center gap-2 mt-2 w-full">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
        <span>
          Includes {numOperators} Operators ({billingMode === "movie_pkg" ? "Movie Package" : "Day Rental 24hrs"}) as per Equipment
        </span>
      </div>
    );
  }

  // — Excluded card —
  return (
    <div className="pt-4 pb-2 border border-[#d0e0fc] rounded-2xl bg-white mt-4 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="text-xs font-bold text-[#0B3D91]">
            Operator Charges ({numOperators} {numOperators === 1 ? "person" : "persons"})
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-orange-50 text-orange-700 border-orange-200">
            Excluded
          </span>
        </div>
        <div className="text-right shrink-0">
          <span className="text-sm font-black text-zinc-900 leading-none">
            ₹{operatorRate.toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] text-zinc-400 font-medium block mt-0.5">
            per person /Call sheet
          </span>
        </div>
      </div>

      {/* Shift Buttons — driven by backend callSheets[] */}
      <div className="grid grid-cols-4 gap-2 px-4">
        {callSheets.map((cs) => {
          const isSelected = operatorShift.includes(cs.code);
          const timeLabel =
            cs.from_time && cs.to_time
              ? `${fmtTime(cs.from_time)} - ${fmtTime(cs.to_time)}`
              : "";

          return (
            <button
              key={cs.id}
              type="button"
              onClick={() => {
                const current = operatorShift;
                if (current.includes(cs.code)) {
                  // Min limit: prevent deselecting the last active shift
                  if (current.length > 1) {
                    setOperatorShift(current.filter((s) => s !== cs.code));
                  }
                } else {
                  // Max limit: allow selecting at most 2 shifts
                  if (current.length < 2) {
                    setOperatorShift([...current, cs.code]);
                  }
                }
              }}
              className={cn(
                "min-h-[52px] rounded-xl border flex flex-col items-center justify-center px-1.5 py-2 transition-all duration-200 cursor-pointer text-center select-none",
                isSelected
                  ? "border-[#007FFF] bg-[#007FFF]/10 shadow-sm"
                  : "border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300"
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-bold block leading-tight",
                  isSelected ? "text-[#007FFF]" : "text-zinc-800"
                )}
              >
                {cs.name}
              </span>
              {timeLabel && (
                <span
                  className={cn(
                    "text-[9px] font-medium block mt-0.5 whitespace-nowrap",
                    isSelected ? "text-[#007FFF]/70" : "text-zinc-400"
                  )}
                >
                  {timeLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Divider */}
      <div className="h-px bg-[#d0e0fc]" />

      {/* Footer summary */}
      <div className="flex items-center justify-between gap-3 px-4 pb-0.5">
        <span className="text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
          {callSheetsCount} Call Sheet{callSheetsCount !== 1 ? "s" : ""} × {numOperators}{" "}
          {numOperators === 1 ? "person" : "persons"}
        </span>
        <span className="text-lg font-black text-zinc-900 tracking-tight leading-none shrink-0">
          ₹{operatorCost.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
};
