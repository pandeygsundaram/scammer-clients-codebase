"use client";

import { Input } from "@/components/ui/input";
import { Clock, Film } from "lucide-react";
import {
  getBillableRateTypes,
  getPricingFieldForRateUnit,
  getRateSuffix,
  getRateTypeIdField,
  resolveRateTypeSubtitle,
  resolveRateTypeTitle,
  ServiceRateTypeRow,
} from "../../../utils/serviceFields";
import { MixFormatPricing } from "../../../types/addStudio";
import { cn } from "@/lib/utils";
import { DailyRateSection } from "./DailyRateSection";

type VariantRateInputsProps = {
  rateTypes: ServiceRateTypeRow[];
  format: MixFormatPricing;
  serviceKey: string;
  updateMixFormat: (
    serviceKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: unknown,
  ) => void;
};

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

function RateTypeTitleDisplay({ title }: { title: string }) {
  const match = title.match(/^(.*?)\s*(\(.*?\))$/);
  if (match) {
    return (
      <p className="text-[14px] font-semibold text-zinc-900">
        {match[1]}{" "}
        <span className="text-zinc-400 font-normal">{match[2]}</span>
      </p>
    );
  }
  return <p className="text-[14px] font-semibold text-zinc-900">{title}</p>;
}

export const VariantRateInputs = ({
  rateTypes,
  format,
  serviceKey,
  updateMixFormat,
}: VariantRateInputsProps) => {
  const billableRateTypes = getBillableRateTypes(rateTypes);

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
              subtitle={resolveRateTypeSubtitle(rateType)}
              dayShiftRate={format.dayShiftRate}
              dayShiftDuration={format.dayShiftDuration}
              onRateChange={(value) => {
                updateMixFormat(serviceKey, format.id, "dayShiftRate", value);
                updateMixFormat(
                  serviceKey,
                  format.id,
                  "dayShiftRateId",
                  rateType.id,
                );
              }}
              onDurationChange={(value) =>
                updateMixFormat(serviceKey, format.id, "dayShiftDuration", value)
              }
            />
          );
        }

        const value = String(format[pricingField] ?? "");

        const subtitle = resolveRateTypeSubtitle(rateType);

        return (
          <div
            key={rateType.id}
            className="rounded-xl border border-zinc-200 p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <RateTypeIcon unit={rateType.unit} />
              <div>
                <RateTypeTitleDisplay title={resolveRateTypeTitle(rateType)} />
                {subtitle ? (
                  <p className="text-[13px] text-zinc-500">{subtitle}</p>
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
                  updateMixFormat(
                    serviceKey,
                    format.id,
                    pricingField,
                    e.target.value,
                  );
                  updateMixFormat(
                    serviceKey,
                    format.id,
                    getRateTypeIdField(pricingField) as keyof MixFormatPricing,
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
