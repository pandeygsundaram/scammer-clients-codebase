import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { genId } from "@/features/rental/studio/config/addStudio";
import {
  MixFormatPricing,
  ServicePricing,
} from "@/features/rental/studio/types/addStudio";
import { ChevronRight, Percent, Plus, X } from "lucide-react";
import { Dispatch, SetStateAction } from "react";

interface VolumeDiscountsProps {
  format: MixFormatPricing;
  svc: { key: string; label: string; description: string };
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
}

export const VolumeDiscounts = ({
  format,
  svc,
  setServices,
}: VolumeDiscountsProps) => {
  const addMixFormatDiscountTier = (serviceKey: string, formatId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                volumeDiscountTiers: [
                  ...f.volumeDiscountTiers,
                  { id: genId(), quantity: "", unit: "days", percentOff: "" },
                ],
              }
            : f,
        ),
      },
    }));
  };

  const updateMixFormatDiscountTier = (
    serviceKey: string,
    formatId: string,
    tierId: string,
    field: "quantity" | "unit" | "percentOff",
    value: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                volumeDiscountTiers: f.volumeDiscountTiers.map((t) =>
                  t.id === tierId ? { ...t, [field]: value } : t,
                ),
              }
            : f,
        ),
      },
    }));
  };

  const removeMixFormatDiscountTier = (
    serviceKey: string,
    formatId: string,
    tierId: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                volumeDiscountTiers: f.volumeDiscountTiers.filter(
                  (t) => t.id !== tierId,
                ),
              }
            : f,
        ),
      },
    }));
  };

  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-[rgba(16,185,129,0.1)] flex items-center justify-center shrink-0">
            <Percent className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-zinc-900">
              Volume Discounts
            </p>
            <p className="text-[13px] text-zinc-500">
              Encourage multi-day bookings
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 text-[13px] gap-1.5 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 font-medium"
          onClick={() => addMixFormatDiscountTier(svc.key, format.id)}
        >
          <Plus className="h-4 w-4" /> Add Tier
        </Button>
      </div>

      {format.volumeDiscountTiers.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
          <Percent className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
          <p className="text-[13px] text-zinc-400 font-medium">
            No discount tiers yet
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {format.volumeDiscountTiers.map((tier) => (
            <div
              key={tier.id}
              className="flex items-center gap-3 rounded-lg bg-zinc-50 border border-zinc-100 px-4 py-3"
            >
              <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                Buy
              </span>
              <Input
                value={tier.quantity}
                onChange={(e) =>
                  updateMixFormatDiscountTier(
                    svc.key,
                    format.id,
                    tier.id,
                    "quantity",
                    e.target.value,
                  )
                }
                placeholder="0"
                className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
              />

              <Select
                value={tier.unit || "days"}
                onValueChange={(val) =>
                  updateMixFormatDiscountTier(
                    svc.key,
                    format.id,
                    tier.id,
                    "unit",
                    val,
                  )
                }
              >
                <SelectTrigger className="h-9 w-[85px] text-[13px] bg-white border-zinc-200 focus:ring-[#007FFF]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="days">Days</SelectItem>
                  <SelectItem value="reels">Reels</SelectItem>
                </SelectContent>
              </Select>

              <ChevronRight className="h-4 w-4 text-zinc-300 shrink-0 mx-2" />
              <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                Get
              </span>
              <Input
                value={tier.percentOff}
                onChange={(e) =>
                  updateMixFormatDiscountTier(
                    svc.key,
                    format.id,
                    tier.id,
                    "percentOff",
                    e.target.value,
                  )
                }
                placeholder="0"
                className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
              />
              <span className="text-[13px] text-zinc-500 shrink-0">% Off</span>
              <button
                type="button"
                onClick={() =>
                  removeMixFormatDiscountTier(svc.key, format.id, tier.id)
                }
                className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
