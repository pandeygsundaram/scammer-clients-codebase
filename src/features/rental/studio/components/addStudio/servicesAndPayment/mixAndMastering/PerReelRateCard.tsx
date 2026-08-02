import { Input } from "@/components/ui/input";
import { MixFormatPricing } from "@/features/rental/studio/types/addStudio";
import { Film } from "lucide-react";

interface PerReelRateCardProps {
  format: MixFormatPricing;
  updateMixFormat: (
    svcKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const PerReelRateCard = ({
  format,
  updateMixFormat,
  svc,
}: PerReelRateCardProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <div className="flex items-start gap-3 mb-6">
        <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
          <Film className="h-4.5 w-4.5 text-emerald-500" />
        </div>
        <div>
          <p className="text-[14px] font-semibold text-zinc-900">
            Per Reel{" "}
            <span className="text-zinc-400 font-normal">
              (Max 20 min)
            </span>
          </p>
          <p className="text-[13px] text-zinc-500">Rate per reel</p>
        </div>
      </div>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
          ₹
        </span>
        <Input
          placeholder="0"
          value={format.perReelRate}
          onChange={(e) =>
            updateMixFormat(svc.key, format.id, "perReelRate", e.target.value)
          }
          className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
        />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
          / reel
        </span>
      </div>
    </div>
  );
};
