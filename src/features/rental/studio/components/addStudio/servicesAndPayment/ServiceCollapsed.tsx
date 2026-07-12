import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { ServicePricing } from "../../../types/addStudio";

interface ServiceCollapsedProps {
  isExpanded: boolean;
  pricing: ServicePricing;
  svc: any;
  updateService: (key: string, field: keyof ServicePricing, value: any) => void;
  onEnabledChange?: (key: string, enabled: boolean) => void;
  setExpandedService: (key: string | null) => void;
}

export const ServiceCollapsed = ({
  isExpanded,
  pricing,
  svc,
  updateService,
  onEnabledChange,
  setExpandedService,
}: ServiceCollapsedProps) => {
  return (
    <>
      <div
        className={cn(
          "flex items-center justify-between px-5 py-4 cursor-pointer transition-all border-l-[3px]",
          isExpanded
            ? "bg-white border-l-[#007FFF] border-b border-zinc-100"
            : "bg-white hover:bg-zinc-50 border-l-transparent",
        )}
        onClick={() => setExpandedService(isExpanded ? null : svc.key)}
      >
        <div className="space-y-0.5">
          <p
            className={cn(
              "text-[14px] font-semibold transition-colors",
              pricing.enabled ? "text-zinc-900" : "text-zinc-500",
            )}
          >
            {svc.label}
          </p>
          <p className="text-[13px] text-zinc-500">{svc.description}</p>
        </div>
        <div className="flex items-center gap-3">
          {!pricing.enabled && (
            <span className="text-[13px] font-medium text-zinc-400 mr-1 hidden sm:inline-block">
              Inactive
            </span>
          )}
          <div
            className="flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Switch
              checked={pricing.enabled}
              onCheckedChange={(val) => {
                if (onEnabledChange) {
                  onEnabledChange(svc.key, val);
                } else {
                  updateService(svc.key, "enabled", val);
                }
                if (val && !isExpanded) setExpandedService(svc.key);
              }}
              className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-zinc-200"
            />
          </div>
          <div
            className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center transition-all",
              isExpanded ? "bg-zinc-100 text-zinc-900" : "text-zinc-300",
            )}
          >
            <ChevronDown
              className={cn(
                "h-4.5 w-4.5 transition-transform duration-300",
                isExpanded && "rotate-180",
              )}
            />
          </div>
        </div>
      </div>
    </>
  );
};
