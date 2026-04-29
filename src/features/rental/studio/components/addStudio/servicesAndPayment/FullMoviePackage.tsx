import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, Film, Info, Percent } from "lucide-react";

interface FullMoviePackageProps {
  pricing: {
    fullPackageMaxDuration: string;
    fullPackagePrice: string;
    fullPackageDiscount?: string;
  };
  updateService: (
    svcKey: string,
    field: keyof FullMoviePackageProps["pricing"],
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const FullMoviePackage = ({
  pricing,
  updateService,
  svc,
}: FullMoviePackageProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5 mt-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-9 w-9 rounded-full bg-violet-50 flex items-center justify-center shrink-0">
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
                value={pricing.fullPackageMaxDuration}
                onChange={(e) =>
                  updateService(
                    svc.key,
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
                value={pricing.fullPackagePrice}
                onChange={(e) =>
                  updateService(svc.key, "fullPackagePrice", e.target.value)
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
                value={pricing.fullPackageDiscount || ""}
                onChange={(e) =>
                  updateService(svc.key, "fullPackageDiscount", e.target.value)
                }
                className="h-11 text-[14px] pr-9 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
              />
              <Percent className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            </div>
          </div>
        </div>
      </div>
      {pricing.fullPackagePrice &&
        pricing.fullPackageDiscount &&
        Number(pricing.fullPackageDiscount) > 0 && (
          <div className="mt-3 px-1">
            <p className="text-[12px] text-zinc-400 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" />
              This {pricing.fullPackageDiscount}% discount will apply to all{" "}
              <strong>Deliverables & Add-ons</strong> when this package is
              selected.
            </p>
          </div>
        )}
    </div>
  );
};
