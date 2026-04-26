import { Clock, Plus, X } from "lucide-react";
import { MixFormatPricing, StudioType } from "../../../../types/addStudio";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DailyRateCardProps {
  format: MixFormatPricing;
  updateMixFormat: (
    svcKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const DailyRateCard = ({
  format,
  updateMixFormat,
  svc,
}: DailyRateCardProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-6 w-6 rounded-full bg-orange-50 flex items-center justify-center">
          <Clock className="h-3 w-3 text-orange-400" />
        </div>
        <div>
          <h4 className="text-[13px] font-semibold text-zinc-900">
            Daily Rate{" "}
            <span className="text-zinc-400 font-normal">
              ({format.dayShiftDuration || "8"} Hrs Shift)
            </span>
          </h4>
          <p className="text-[11px] text-zinc-400">Per day charge</p>
        </div>
      </div>

      {/* Daily Rate Input */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-zinc-400">
          ₹
        </span>
        <Input
          placeholder="0"
          value={format.dayShiftRate}
          onChange={(e) =>
            updateMixFormat(svc.key, format.id, "dayShiftRate", e.target.value)
          }
          className="h-10 text-[14px] pl-7 pr-14 bg-zinc-50/60 border-zinc-200 focus-visible:ring-orange-500 rounded-xl"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-zinc-400 font-medium">
          / day
        </span>
      </div>

      {/* Shift Duration */}
      <div className="space-y-1.5">
        <p className="text-[11px] text-zinc-400">Shift Duration (Hours)</p>

        <div className="flex flex-wrap gap-1.5">
          {["8", "12", "24"].map((h) => {
            const currentDur = format.dayShiftDuration || "8";
            const isPreset = ["8", "12", "24"].includes(currentDur);
            const isSelected = isPreset && currentDur === h;

            return (
              <button
                key={h}
                type="button"
                onClick={() =>
                  updateMixFormat(svc.key, format.id, "dayShiftDuration", h)
                }
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-all",
                  isSelected
                    ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-200/60"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:bg-zinc-50",
                )}
              >
                {h}hrs
              </button>
            );
          })}

          {(() => {
            const currentDur = format.dayShiftDuration || "8";
            const isCustomActive = !["8", "12", "24"].includes(currentDur);

            if (isCustomActive) {
              return (
                <div className="rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-all flex items-center gap-1.5 border-blue-400 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-200/60">
                  <Plus className="h-3 w-3 shrink-0" />
                  <input
                    autoFocus
                    placeholder="e.g. 16"
                    value={currentDur}
                    onChange={(e) =>
                      updateMixFormat(
                        svc.key,
                        format.id,
                        "dayShiftDuration",
                        e.target.value,
                      )
                    }
                    className="bg-transparent outline-none text-[12px] font-medium text-blue-700 placeholder:text-blue-400 w-[40px]"
                  />
                  <span className="text-[11px] text-blue-400">hrs</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateMixFormat(
                        svc.key,
                        format.id,
                        "dayShiftDuration",
                        "8",
                      )
                    }
                    className="text-blue-400 hover:text-blue-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            }

            return (
              <button
                type="button"
                onClick={() =>
                  updateMixFormat(svc.key, format.id, "dayShiftDuration", "")
                }
                className="rounded-lg border border-dashed border-zinc-300 px-2.5 py-1 text-[12px] font-medium transition-all flex items-center gap-1 text-zinc-400 hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/30"
              >
                <Plus className="h-3 w-3" />
                Custom
              </button>
            );
          })()}
        </div>

        <p className="text-[10px] text-zinc-400">
          Standard working hours per shooting day
        </p>
      </div>
    </div>
  );
};
