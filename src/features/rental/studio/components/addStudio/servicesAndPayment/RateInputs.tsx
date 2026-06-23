import { Clock, Film } from "lucide-react";
import { ServicePricing } from "../../../types/addStudio";
import { Input } from "@/components/ui/input";
import { DailyRateSection } from "./DailyRateSection";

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

          <DailyRateSection
            dayShiftRate={pricing.dayShiftRate}
            dayShiftDuration={pricing.dayShiftDuration}
            onRateChange={(value) => updateService(svc.key, "dayShiftRate", value)}
            onDurationChange={(value) =>
              updateService(svc.key, "dayShiftDuration", value)
            }
          />
        </>
      )}
    </div>
  );
};
