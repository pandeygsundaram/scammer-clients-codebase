import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronRight, Percent, Plus, X } from "lucide-react";
import { genId } from "../../../config/addStudio";
import { Dispatch, SetStateAction } from "react";
import { ServicePricing } from "../../../types/addStudio";

interface VolumeDurationProps {
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
  pricing: ServicePricing;
  svc: { key: string; label: string; description: string };
}

export const VolumeDuration = ({
  setServices,
  pricing,
  svc,
}: VolumeDurationProps) => {
  const addDiscountTier = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        volumeDiscountTiers: [
          ...prev[serviceKey].volumeDiscountTiers,
          { id: genId(), days: "", percentOff: "" },
        ],
      },
    }));
  };

  const updateDiscountTier = (
    serviceKey: string,
    tierId: string,
    field: "days" | "percentOff",
    value: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        volumeDiscountTiers: prev[serviceKey].volumeDiscountTiers.map((t) =>
          t.id === tierId ? { ...t, [field]: value } : t,
        ),
      },
    }));
  };

  const removeDiscountTier = (serviceKey: string, tierId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        volumeDiscountTiers: prev[serviceKey].volumeDiscountTiers.filter(
          (t) => t.id !== tierId,
        ),
      },
    }));
  };

  return (
    <div className="rounded-xl border border-zinc-200 p-5 mt-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
            <Percent className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-zinc-900">
              {pricing.rateType === "minute_reel"
                ? "Duration Discounts"
                : "Volume Discounts"}
            </p>
            <p className="text-[13px] text-zinc-500">
              {pricing.rateType === "minute_reel"
                ? "Discounts for bulk reels"
                : "Encourage multi-day bookings"}
            </p>
            <p className="text-[12px] text-zinc-400">
              {pricing.rateType == "minute_reel"
                ? "These discounts apply to the per reel rate only."
                : "These discounts apply to the daily rate (shift) only."
              }
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 text-[13px] gap-1.5 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 font-medium"
          onClick={() => addDiscountTier(svc.key)}
        >
          <Plus className="h-4 w-4" /> Add Tier
        </Button>
      </div>

      {
        pricing.volumeDiscountTiers.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
            <Percent className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
            <p className="text-[13px] text-zinc-400 font-medium">
              No discount tiers yet
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pricing.volumeDiscountTiers.map((tier) => (
              <div
                key={tier.id}
                className="flex items-center gap-3 rounded-lg bg-zinc-50 border border-zinc-100 px-4 py-3"
              >
                <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                  {pricing.rateType === "minute_reel" ? "On" : "Buy"}
                </span>
                <Input
                  value={tier.days}
                  onChange={(e) =>
                    updateDiscountTier(svc.key, tier.id, "days", e.target.value)
                  }
                  placeholder="0"
                  className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                />
                <span className="text-[13px] text-zinc-500 shrink-0">
                  {pricing.rateType === "minute_reel" ? "+ Reels" : "days"}
                </span>
                <ChevronRight className="h-4 w-4 text-zinc-300 shrink-0 mx-2" />
                <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                  Get
                </span>
                <Input
                  value={tier.percentOff}
                  onChange={(e) =>
                    updateDiscountTier(
                      svc.key,
                      tier.id,
                      "percentOff",
                      e.target.value,
                    )
                  }
                  placeholder="0"
                  className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                />
                <span className="text-[13px] text-zinc-500 shrink-0">% Off</span>
                <Button
                  type="button"
                  onClick={() => removeDiscountTier(svc.key, tier.id)}
                  className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )
      }
    </div >
  );
};
