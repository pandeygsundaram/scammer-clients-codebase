import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, Clock, Film, Info, Percent } from "lucide-react";

interface FullMoviePackageProps {
  pricing: {
    fullPackageMaxDuration: string;
    fullPackageMaxDays?: string;
    fullPackagePrice: string;
    fullPackageDiscount?: string;
  };
  updateService: (
    svcKey: string,
    field: keyof FullMoviePackageProps["pricing"],
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
  studioType?: string;
}

export const FullMoviePackage = ({
  pricing,
  updateService,
  svc,
  studioType,
}: FullMoviePackageProps) => {
  const isVideo =
    studioType === "Video" ||
    svc.key === "editing" ||
    svc.key === "di_colourist" ||
    svc.key === "full_suite_video" ||
    svc.key.includes("edit");

  const actionText = isVideo ? "editing" : "recording";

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
            Flat rate for full-length feature film {actionText}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-4">
          {/* Max Hrs Duration */}
          <div className="space-y-2 min-w-0">
            <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
              Max Hrs Duration
            </Label>
            <div className="relative">
              <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="e.g. 500 Hours"
                value={pricing.fullPackageMaxDuration}
                onChange={(e) =>
                  updateService(
                    svc.key,
                    "fullPackageMaxDuration",
                    e.target.value,
                  )
                }
                className="h-11 text-[14px] pl-10 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF] w-full"
              />
            </div>
          </div>

          {/* Max Day */}
          <div className="space-y-2 min-w-0">
            <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
              Max Day
            </Label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="e.g. 30 days"
                value={pricing.fullPackageMaxDays ?? ""}
                onChange={(e) =>
                  updateService(svc.key, "fullPackageMaxDays", e.target.value)
                }
                className="h-11 text-[14px] pl-10 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF] w-full"
              />
            </div>
          </div>

          {/* Package Price */}
          <div className="space-y-2 min-w-0">
            <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
              Package Price
            </Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500 pointer-events-none select-none w-4 text-center">
                ₹
              </span>
              <Input
                placeholder="0"
                value={pricing.fullPackagePrice}
                onChange={(e) =>
                  updateService(svc.key, "fullPackagePrice", e.target.value)
                }
                className="h-11 text-[14px] pl-8 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF] w-full"
              />
            </div>
          </div>
        </div>

        <p className="text-[12px] text-zinc-400 px-1">
          Note: Max duration. Calculation E.g. 8 hrs/day Shift * No. days = Max Duration
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2 min-w-0">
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
                className="h-11 text-[14px] pr-9 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF] w-full"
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
              <strong>Deliverables &amp; Add-ons</strong> when this package is
              selected.
            </p>
          </div>
        )}
    </div>
  );
};
