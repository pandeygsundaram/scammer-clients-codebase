import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  FullSuiteConfig,
  ServicePricing,
} from "@/features/rental/studio/types/addStudio";
import { Music } from "lucide-react";

interface SongRecordingProps {
  pricing: ServicePricing;
  updateFullSuiteConfig: (
    serviceKey: string,
    section: keyof FullSuiteConfig,
    field: string,
    value: any,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const SongRecording = ({
  pricing,
  updateFullSuiteConfig,
  svc,
}: SongRecordingProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
            <Music className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[15px] font-semibold text-zinc-900">
              Song Recording
            </h4>
            <p className="text-[13px] text-zinc-500">
              Album Package Allocation
            </p>
          </div>
        </div>
        <Switch
          checked={pricing?.fullSuiteConfig?.songRecording?.enabled}
          onCheckedChange={(v) =>
            updateFullSuiteConfig(svc.key, "songRecording", "enabled", v)
          }
          className="data-[state=checked]:bg-[#007FFF]"
        />
      </div>

      {pricing?.fullSuiteConfig?.songRecording?.enabled && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-zinc-700">
              Number of Songs
            </label>
            <div className="relative">
              <Input
                value={pricing.fullSuiteConfig.songRecording.songCount}
                onChange={(e) =>
                  updateFullSuiteConfig(
                    svc.key,
                    "songRecording",
                    "songCount",
                    e.target.value,
                  )
                }
                className="pl-3 pr-16 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                placeholder="5"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                songs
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
                value={pricing.fullSuiteConfig.songRecording.price}
                onChange={(e) =>
                  updateFullSuiteConfig(
                    svc.key,
                    "songRecording",
                    "price",
                    e.target.value,
                  )
                }
                className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                placeholder="150,000"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
