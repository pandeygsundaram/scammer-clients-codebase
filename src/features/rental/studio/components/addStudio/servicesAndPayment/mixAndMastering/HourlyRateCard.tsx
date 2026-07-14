import { Input } from "@/components/ui/input";
import { Clock } from "lucide-react";
import { MixFormatPricing, StudioType } from "../../../../types/addStudio";

interface HourlyRateCardProps {
  format: MixFormatPricing;
  updateMixFormat: (
    svcKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const HourlyRateCard = ({
  format,
  updateMixFormat,
  svc,
}: HourlyRateCardProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-full bg-[rgba(0,127,255,0.1)] flex items-center justify-center shrink-0">
          <Clock className="h-4.5 w-4.5 text-[#007FFF]" />
        </div>
        <div>
          <p className="text-[14px] font-semibold text-zinc-900">Hourly Rate</p>
          <p className="text-[13px] text-zinc-500">Per hour charge</p>
        </div>
      </div>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
          ₹
        </span>
        <Input
          placeholder="0"
          value={format.hourlyRate}
          onChange={(e) =>
            updateMixFormat(svc.key, format.id, "hourlyRate", e.target.value)
          }
          className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
        />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
          / hr
        </span>
      </div>
    </div>
  );
};
