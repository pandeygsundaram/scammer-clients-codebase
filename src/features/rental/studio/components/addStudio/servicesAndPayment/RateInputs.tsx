import { Clock, Film } from "lucide-react";
import { ServicePricing } from "../../../types/addStudio";
import { Input } from "@/components/ui/input";
import { DailyRateSection } from "./DailyRateSection";
import {
  getBillableRateTypes,
  getPricingFieldForRateUnit,
  getRateSuffix,
  getRateTypeIdField,
  ServiceRateTypeRow,
} from "../../../utils/serviceFields";
import { cn } from "@/lib/utils";

interface RateInputsProps {
  pricing: ServicePricing;
  updateService: (
    svcKey: string,
    field: keyof ServicePricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
  rateTypes?: ServiceRateTypeRow[];
}

function RateTypeIcon({ unit }: { unit: string }) {
  const isDay = unit === "day";
  const isReel = unit === "reel";

  return (
    <div
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
        isDay ? "bg-emerald-50" : isReel ? "bg-amber-50" : "bg-blue-50",
      )}
    >
      {isReel ? (
        <Film className="h-4.5 w-4.5 text-amber-500" />
      ) : (
        <Clock
          className={cn(
            "h-4.5 w-4.5",
            isDay ? "text-emerald-500" : "text-[#007FFF]",
          )}
        />
      )}
    </div>
  );
}

export const RateInputs = ({
  pricing,
  updateService,
  svc,
  rateTypes,
}: RateInputsProps) => {
  const billableRateTypes = getBillableRateTypes(rateTypes ?? []);

  if (billableRateTypes.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {billableRateTypes.map((rateType) => {
        const pricingField = getPricingFieldForRateUnit(rateType.unit);
        if (!pricingField) return null;

        if (rateType.unit === "day") {
          return (
            <DailyRateSection
              key={rateType.id}
              title={rateType.name}
              subtitle={
                rateType.description?.trim() || "Per day charge"
              }
              dayShiftRate={pricing.dayShiftRate}
              dayShiftDuration={pricing.dayShiftDuration}
              onRateChange={(value) => {
                updateService(svc.key, "dayShiftRate", value);
                updateService(
                  svc.key,
                  getRateTypeIdField("dayShiftRate"),
                  rateType.id,
                );
              }}
              onDurationChange={(value) =>
                updateService(svc.key, "dayShiftDuration", value)
              }
            />
          );
        }

        const value = String(pricing[pricingField] ?? "");

        return (
          <div
            key={rateType.id}
            className="rounded-xl border border-zinc-200 p-5"
          >
            <div className={`flex gap-3 mb-6 ${rateType.description ? "items-start" : "items-center"}`}>
              <RateTypeIcon unit={rateType.unit} />
              <div>
                <p className="text-[14px] font-semibold text-zinc-900">
                  {rateType.name}
                </p>
                {rateType.description ? (
                  <p className="text-[13px] text-zinc-500">
                    {rateType.description}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                ₹
              </span>
              <Input
                placeholder="0"
                value={value}
                onChange={(e) => {
                  updateService(svc.key, pricingField, e.target.value);
                  updateService(
                    svc.key,
                    getRateTypeIdField(pricingField),
                    rateType.id,
                  );
                }}
                className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                {getRateSuffix(pricingField)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
