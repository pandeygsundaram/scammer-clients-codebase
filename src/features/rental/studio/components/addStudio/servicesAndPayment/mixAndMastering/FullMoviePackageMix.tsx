import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MixFormatPricing } from "@/features/rental/studio/types/addStudio";
import { Clock, Film, Info, Percent } from "lucide-react";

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

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
              Max Duration
            </Label>
            <div className="relative">
              <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="e.g. 120 minutes"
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

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
              Add-on Bundle Discount (%)
            </Label>
            <div className="relative">
              <Input
                placeholder="0"
                value={format.fullPackageDiscount || ""}
                onChange={(e) =>
                  updateMixFormat(
                    svc.key,
                    format.id,
                    "fullPackageDiscount",
                    e.target.value,
                  )
                }
                className="h-11 text-[14px] pr-9 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <Percent className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            </div>
          </div>
        </div>
      </div>

      {format.fullPackageDiscount &&
        Number(format.fullPackageDiscount) > 0 && (
          <div className="mt-3 px-1">
            <p className="text-[12px] text-zinc-400 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0" />
              This {format.fullPackageDiscount}% discount will apply to all{" "}
              <strong>Deliverables & Add-ons</strong> when this package is
              selected.
            </p>
          </div>
        )}
    </div>
  );
};
