import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MixFormatPricing } from "@/features/rental/studio/types/addStudio";
import { Clock, Film } from "lucide-react";

interface FullMoviePackageProps {
  format: MixFormatPricing;
  updateMixFormat: (
    svcKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const FullMoviePackageMix = ({
  format,
  updateMixFormat,
  svc,
}: FullMoviePackageProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-9 w-9 rounded-full bg-[rgba(139,92,246,0.1)] flex items-center justify-center shrink-0">
          <Film className="h-4.5 w-4.5 text-violet-500" />
        </div>
        <div>
          <p className="text-[14px] font-semibold text-zinc-900">
            Full Movie Package
          </p>
          <p className="text-[13px] text-zinc-500">
            Flat rate for full-length feature film recording
          </p>
        </div>
      </div>

      <div className="grid grid-cols-[1.5fr,1fr] gap-4">
        <div className="space-y-2">
          <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
            Max Duration
          </Label>
          <div className="relative">
            <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="e.g. 2 hours"
              value={format.fullPackageMaxDuration}
              onChange={(e) =>
                updateMixFormat(
                  svc.key,
                  format.id,
                  "fullPackageMaxDuration",
                  e.target.value,
                )
              }
              className="h-11 text-[14px] pl-10 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
            Package Price
          </Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
              ₹
            </span>
            <Input
              placeholder="0"
              value={format.fullPackagePrice}
              onChange={(e) =>
                updateMixFormat(
                  svc.key,
                  format.id,
                  "fullPackagePrice",
                  e.target.value,
                )
              }
              className="h-11 text-[14px] pl-8 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
