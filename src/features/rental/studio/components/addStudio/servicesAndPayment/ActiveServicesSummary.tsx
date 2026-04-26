import { Badge } from "@/components/ui/badge";
import { serviceConfig } from "../../../config/addStudio";
import { ServicePricing, StudioType } from "../../../types/addStudio";

interface ActiveServicesSummaryProps {
  studioType: StudioType;
  services: Record<string, ServicePricing>;
}

export const ActiveServicesSummary = ({
  studioType,
  services,
}: ActiveServicesSummaryProps) => {
  return (
    <>
      {(() => {
        const enabledServices = serviceConfig[studioType].filter(
          (s) => services[s.key]?.enabled,
        );
        return enabledServices.length > 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-medium text-zinc-700">
                  Active Services
                </span>
              </div>
              <Badge
                variant="secondary"
                className="text-[11px] px-2 py-0.5 bg-[rgba(0,127,255,0.1)] text-[#007FFF] border border-[rgba(0,127,255,0.2)]"
              >
                {enabledServices.length} Enabled
              </Badge>
              <div className="flex items-center gap-1.5 ml-1">
                {enabledServices.map((s) => (
                  <Badge
                    key={s.key}
                    variant="outline"
                    className="text-[11px] px-2 py-0.5 bg-zinc-50 text-zinc-600 border-zinc-200 rounded-[10px]"
                  >
                    {s.label.replace(
                      "Voice & Dialogue Recording",
                      "Voice & Dialogue Rec.",
                    )}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ) : null;
      })()}
    </>
  );
};
