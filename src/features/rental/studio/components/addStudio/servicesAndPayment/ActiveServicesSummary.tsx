import { Badge } from "@/components/ui/badge";
import { ServicePricing } from "../../../types/addStudio";
import { ServiceDisplayItem } from "../../../utils/serviceFields";

interface ActiveServicesSummaryProps {
  serviceItems: ServiceDisplayItem[];
  services: Record<string, ServicePricing>;
}

export const ActiveServicesSummary = ({
  serviceItems,
  services,
}: ActiveServicesSummaryProps) => {
  const enabledServices = serviceItems.filter(
    (item) => services[item.formKey]?.enabled,
  );

  if (enabledServices.length === 0) return null;

  return (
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
          {enabledServices.map((item) => (
            <Badge
              key={item.formKey}
              variant="outline"
              className="text-[11px] px-2 py-0.5 bg-zinc-50 text-zinc-600 border-zinc-200 rounded-[10px]"
            >
              {item.label}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};
