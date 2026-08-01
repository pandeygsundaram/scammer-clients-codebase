"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  MixFormatPricing,
  ServicePricing,
} from "../../../types/addStudio";
import { genId } from "../../../config/addStudio";
import { ServiceRateTypeRow } from "../../../utils/serviceFields";
import { Dispatch, SetStateAction } from "react";
import { Plus, Trash2 } from "lucide-react";
import { FullMoviePackageMix } from "./mixAndMastering/FullMoviePackageMix";
import { DeliverablesAndAddOnsMix } from "./mixAndMastering/DeliverablesAndAddOnsMix";
import { VariantRateInputs } from "./VariantRateInputs";
import { VolumeDiscounts } from "./mixAndMastering/VolumeDiscounts";

type ServiceVariantPricingProps = {
  serviceKey: string;
  label: string;
  pricing: ServicePricing;
  rateTypes: ServiceRateTypeRow[];
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
  updateMixFormat: (
    serviceKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: unknown,
  ) => void;
  studioType?: string;
};

function createCustomMixFormat(): MixFormatPricing {
  return {
    id: genId(),
    label: "",
    isCustom: true,
    enabled: true,
    hourlyRate: "",
    dayShiftRate: "",
    dayShiftDuration: "8",
    perMinuteRate: "",
    perReelRate: "",
    fullPackagePrice: "",
    fullPackageMaxDuration: "",
    fullPackageMaxDays: "",
    fullPackageDiscount: "",
    volumeDiscountTiers: [],
    deliverables: [],
  };
}

export const ServiceVariantPricing = ({
  serviceKey,
  label,
  pricing,
  rateTypes,
  setServices,
  updateMixFormat,
  studioType,
}: ServiceVariantPricingProps) => {
  const formats = pricing.mixFormats ?? [];

  const addMixFormat = () => {
    setServices((prev) => {
      const currentSvc = prev[serviceKey] ?? { ...pricing };
      const currentFormats = currentSvc.mixFormats ?? [];
      return {
        ...prev,
        [serviceKey]: {
          ...currentSvc,
          mixFormats: [...currentFormats, createCustomMixFormat()],
        },
      };
    });
  };

  const deleteMixFormat = (formatId: string) => {
    setServices((prev) => {
      const currentSvc = prev[serviceKey];
      if (!currentSvc) return prev;
      return {
        ...prev,
        [serviceKey]: {
          ...currentSvc,
          mixFormats: (currentSvc.mixFormats ?? []).filter(
            (f) => f.id !== formatId,
          ),
        },
      };
    });
  };

  return (
    <div className="space-y-4">
      {formats.map((format) => (
        <div
          key={format.id}
          className="rounded-xl border border-zinc-200 overflow-hidden bg-white"
        >
          <div className="flex items-center justify-between px-4 py-3 bg-zinc-50 border-b border-zinc-100">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Switch
                checked={format.enabled}
                onCheckedChange={(val) =>
                  updateMixFormat(serviceKey, format.id, "enabled", val)
                }
                className="data-[state=checked]:bg-[#007FFF] shrink-0 bg-[#CCCED4]"
              />
              {format.isCustom ? (
                <Input
                  value={format.label}
                  onChange={(e) =>
                    updateMixFormat(serviceKey, format.id, "label", e.target.value)
                  }
                  className="h-8 w-full max-w-[200px] text-[14px] font-semibold bg-white border-zinc-200 focus-visible:ring-[#007FFF]"
                  placeholder="Format Name"
                />
              ) : (
                <span
                  className={cn(
                    "text-[14px] font-semibold",
                    format.enabled ? "text-zinc-900" : "text-zinc-400",
                  )}
                >
                  {format.label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {format.enabled && (
                <Badge
                  variant="secondary"
                  className="bg-emerald-50 text-emerald-700 border-emerald-100 px-2 py-0.5 text-[10px] font-medium"
                >
                  Active
                </Badge>
              )}
              {format.isCustom && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => deleteMixFormat(format.id)}
                  className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>

          {format.enabled && (
            <div className="p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
              <VariantRateInputs
                rateTypes={rateTypes}
                format={format}
                serviceKey={serviceKey}
                updateMixFormat={updateMixFormat}
              />

              {rateTypes.some((rate) => rate.has_discount) && (
                <VolumeDiscounts
                  format={format}
                  svc={{ key: serviceKey, label, description: "" }}
                  setServices={setServices}
                />
              )}

              <FullMoviePackageMix
                format={format}
                updateMixFormat={updateMixFormat}
                svc={{ key: serviceKey, label, description: "" }}
                studioType={studioType}
              />

              <DeliverablesAndAddOnsMix
                format={format}
                svc={{ key: serviceKey, label, description: "" }}
                setServices={setServices}
              />
            </div>
          )}
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed border-zinc-300 text-zinc-500 hover:border-[#007FFF] hover:text-[#007FFF] hover:bg-[#007FFF]/5 h-11"
        onClick={addMixFormat}
      >
        <Plus className="h-4 w-4 mr-2" /> Add Mixing Format
      </Button>
    </div>
  );
};
