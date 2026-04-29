import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  FullSuiteConfig,
  ServicePricing,
} from "@/features/rental/studio/types/addStudio";
import { Volume2 } from "lucide-react";

interface SoundDesignProps {
  pricing: ServicePricing;
  updateFullSuiteConfig: (
    serviceKey: string,
    section: keyof FullSuiteConfig,
    field: string,
    value: any,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const SoundDesign = ({
  pricing,
  updateFullSuiteConfig,
  svc,
}: SoundDesignProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <Volume2 className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[15px] font-semibold text-zinc-900">
              Sound Design (SFX)
            </h4>
            <p className="text-[13px] text-zinc-500">
              Feature Length Allocation
            </p>
          </div>
        </div>
        <Switch
          checked={pricing?.fullSuiteConfig?.soundDesign?.enabled}
          onCheckedChange={(v) =>
            updateFullSuiteConfig(svc.key, "soundDesign", "enabled", v)
          }
          className="data-[state=checked]:bg-[#007FFF]"
        />
      </div>

      {pricing?.fullSuiteConfig?.soundDesign?.enabled && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-zinc-700">
              Max Duration (Minutes)
            </label>
            <div className="relative">
              <Input
                value={pricing?.fullSuiteConfig?.soundDesign?.maxMinutes}
                onChange={(e) =>
                  updateFullSuiteConfig(
                    svc.key,
                    "soundDesign",
                    "maxMinutes",
                    e.target.value,
                  )
                }
                className="pl-3 pr-14 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                placeholder="150"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                mins
              </span>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-zinc-700">
              Allocated Value
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                ₹
              </span>
              <Input
                value={pricing.fullSuiteConfig.soundDesign.price}
                onChange={(e) =>
                  updateFullSuiteConfig(
                    svc.key,
                    "soundDesign",
                    "price",
                    e.target.value,
                  )
                }
                className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                placeholder="250,000"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
