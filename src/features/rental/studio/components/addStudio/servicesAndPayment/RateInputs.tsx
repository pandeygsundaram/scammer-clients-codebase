import { Clock, Film, Plus, X } from "lucide-react";
import { MixFormatPricing, ServicePricing } from "../../../types/addStudio";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface RateInputsProps {
  pricing: ServicePricing;
  updateService: (
    svcKey: string,
    field: keyof ServicePricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const RateInputs = ({
  pricing,
  updateService,
  svc,
}: RateInputsProps) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      {pricing.rateType === "minute_reel" ? (
        <>
          {/* Per Minute Rate Card */}
          <div className="rounded-xl border border-zinc-200 p-5">
            <div className="flex items-start gap-3 mb-6">
              <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <Clock className="h-4.5 w-4.5 text-[#007FFF]" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-zinc-900">
                  Per Minute
                </p>
                <p className="text-[13px] text-zinc-500">
                  Rate per minute of footage
                </p>
              </div>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                ₹
              </span>
              <Input
                placeholder="0"
                value={pricing.perMinuteRate || ""}
                onChange={(e) =>
                  updateService(svc.key, "perMinuteRate", e.target.value)
                }
                className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                / min
              </span>
            </div>
          </div>

          {/* Per Reel Rate Card */}
          <div className="rounded-xl border border-zinc-200 p-5">
            <div className="flex items-start gap-3 mb-6">
              <div className="h-9 w-9 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                <Film className="h-4.5 w-4.5 text-amber-500" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-zinc-900">
                  Per Reel
                </p>
                <p className="text-[13px] text-zinc-500">
                  Rate per reel (~20 min)
                </p>
              </div>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                ₹
              </span>
              <Input
                placeholder="0"
                value={pricing.perReelRate || ""}
                onChange={(e) =>
                  updateService(svc.key, "perReelRate", e.target.value)
                }
                className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                / reel
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Hourly Rate Card */}
          <div className="rounded-xl border border-zinc-200 p-5">
            <div className="flex items-start gap-3 mb-6">
              <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <Clock className="h-4.5 w-4.5 text-[#007FFF]" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-zinc-900">
                  Hourly Rate
                </p>
                <p className="text-[13px] text-zinc-500">Per hour charge</p>
              </div>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                ₹
              </span>
              <Input
                placeholder="0"
                value={pricing.hourlyRate}
                onChange={(e) =>
                  updateService(svc.key, "hourlyRate", e.target.value)
                }
                className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                / hr
              </span>
            </div>
          </div>

          {/* Daily Rate Card */}
          <div className="rounded-xl border border-zinc-200 p-5">
            <div className="flex items-start gap-3 mb-5">
              <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                <Clock className="h-4.5 w-4.5 text-emerald-500" />
              </div>
              <div>
                <p className="text-[14px] text-zinc-900">
                  <span className="font-semibold">Daily Rate</span>
                  <span className="text-zinc-400 ml-1.5">
                    ({pricing.dayShiftDuration || "8"} Hrs Shift)
                  </span>
                </p>
                <p className="text-[13px] text-zinc-400">Per day charge</p>
              </div>
            </div>
            <div className="relative mb-4">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                ₹
              </span>
              <Input
                placeholder="0"
                value={pricing.dayShiftRate}
                onChange={(e) =>
                  updateService(svc.key, "dayShiftRate", e.target.value)
                }
                className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                / day
              </span>
            </div>
            {/* Shift Duration Pills */}
            <div>
              <p className="text-[12px] text-zinc-400 mb-2.5">
                Shift Duration (Hours)
              </p>
              {/* Preset row */}
              <div className="flex items-center gap-2.5 mb-2.5">
                {["8", "12", "24"].map((h) => {
                  const currentDur = pricing.dayShiftDuration || "8";
                  const isPreset = ["8", "12", "24"].includes(currentDur);
                  const isSelected = isPreset && currentDur === h;
                  return (
                    <Button
                      key={h}
                      // type="button"
                      variant="outline"
                      onClick={() =>
                        updateService(svc.key, "dayShiftDuration", h)
                      }
                      className={cn(
                        "h-8 min-w-[60px] px-3 rounded-[8px] text-[13px] border transition-all duration-150",
                        isSelected
                          ? "border-[#007FFF] text-[#007FFF] bg-blue-50/50"
                          : "border-zinc-200 text-zinc-500 bg-white hover:border-zinc-300 !hover:text-zinc-700",
                      )}
                    >
                      {h}hrs
                    </Button>
                  );
                })}
              </div>
              {/* Custom row */}
              {(() => {
                const currentDur = pricing.dayShiftDuration || "8";
                const isCustomActive = !["8", "12", "24"].includes(currentDur);
                if (isCustomActive) {
                  return (
                    <div className="flex items-center gap-2">
                      <div className="relative flex items-center">
                        <Input
                          type="number"
                          min="1"
                          max="48"
                          value={currentDur}
                          onChange={(e) =>
                            updateService(
                              svc.key,
                              "dayShiftDuration",
                              e.target.value,
                            )
                          }
                          className="h-10 w-[84px] text-[13px] text-center rounded-[8px] border-[#007FFF] text-[#007FFF] bg-blue-50/50 focus-visible:ring-[#007FFF] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="hrs"
                          autoFocus
                        />
                      </div>
                      <Button
                        variant="outline"
                        onClick={() =>
                          updateService(svc.key, "dayShiftDuration", "8")
                        }
                        className="h-6 w-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  );
                }
                return (
                  <Button
                    variant={"outline"}
                    onClick={() =>
                      updateService(svc.key, "dayShiftDuration", "")
                    }
                    className="h-10 px-4 rounded-[8px] text-[13px] border border-dashed border-zinc-300 text-zinc-400 bg-white hover:border-[#007FFF] hover:text-[#007FFF] transition-all duration-150 flex items-center gap-1.5 justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Custom
                  </Button>
                );
              })()}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
