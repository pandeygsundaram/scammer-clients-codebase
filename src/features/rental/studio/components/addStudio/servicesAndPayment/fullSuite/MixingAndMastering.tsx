import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { genId } from "@/features/rental/studio/config/addStudio";
import {
  FullSuiteConfig,
  ServicePricing,
} from "@/features/rental/studio/types/addStudio";
import { cn } from "@/lib/utils";
import { Plus, Sliders, Trash2 } from "lucide-react";
import { Dispatch, SetStateAction } from "react";

interface MixingAndMasteringProps {
  pricing: ServicePricing;
  updateFullSuiteConfig: (
    serviceKey: string,
    section: keyof FullSuiteConfig,
    field: string,
    value: any,
  ) => void;
  svc: { key: string; label: string; description: string };
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
}

export const MixingAndMastering = ({
  pricing,
  updateFullSuiteConfig,
  svc,
  setServices,
}: MixingAndMasteringProps) => {
  const updateFullSuiteFormat = (
    serviceKey: string,
    formatId: string,
    enabled: boolean,
  ) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              ...config.mixMaster!,
              enabled: config.mixMaster!.enabled,
              formats: config.mixMaster!.formats.map((f) =>
                f.id === formatId ? { ...f, enabled } : f,
              ),
            },
          },
        },
      };
    });
  };

  const updateFullSuiteMixFormatLabel = (
    serviceKey: string,
    formatId: string,
    label: string,
  ) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              enabled: config.mixMaster!.enabled ?? false,
              formats:
                config.mixMaster!.formats?.map((f) =>
                  f.id === formatId ? { ...f, label } : f,
                ) ?? [],
            },
          },
        },
      };
    });
  };

  const updateFullSuiteMixFormatField = (
    serviceKey: string,
    formatId: string,
    field: "maxMinutes" | "price",
    value: string,
  ) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              enabled: config.mixMaster!.enabled ?? false,
              formats:
                config.mixMaster!.formats?.map((f) =>
                  f.id === formatId ? { ...f, [field]: value } : f,
                ) ?? [],
            },
          },
        },
      };
    });
  };

  const addFullSuiteMixFormat = (serviceKey: string) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              enabled: config.mixMaster!.enabled ?? false,
              formats: [
                ...(config.mixMaster!.formats ?? []),
                {
                  id: genId(),
                  label: "New Format",
                  enabled: true,
                  isCustom: true,
                  maxMinutes: "",
                  price: "",
                },
              ],
            },
          },
        },
      };
    });
  };

  const deleteFullSuiteMixFormat = (serviceKey: string, formatId: string) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              enabled: config.mixMaster!.enabled ?? false,
              formats:
                config.mixMaster!.formats?.filter((f) => f.id !== formatId) ??
                [],
            },
          },
        },
      };
    });
  };

  return (
    <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[15px] font-semibold text-zinc-900">
              Mixing & Mastering
            </h4>
            <p className="text-[13px] text-zinc-500">
              Surround & Atmos Allocation
            </p>
          </div>
        </div>
        <Switch
          checked={pricing?.fullSuiteConfig?.mixMaster?.enabled}
          onCheckedChange={(v) =>
            updateFullSuiteConfig(svc.key, "mixMaster", "enabled", v)
          }
          className="data-[state=checked]:bg-[#007FFF]"
        />
      </div>

      {pricing?.fullSuiteConfig?.mixMaster?.enabled && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
          <p className="text-[13px] font-medium text-zinc-700">
            Supported Formats & Allocations
          </p>

          <div className="space-y-3">
            {pricing?.fullSuiteConfig?.mixMaster?.formats.map((fmt) => (
              <div
                key={fmt.id}
                className={cn(
                  "rounded-lg border transition-all overflow-hidden",
                  fmt.enabled
                    ? "bg-white border-[#007FFF]/30 shadow-sm"
                    : "bg-zinc-50 border-zinc-200",
                )}
              >
                {/* Format Header */}
                <div
                  className={cn(
                    "flex items-center justify-between px-4 py-3",
                    fmt.enabled &&
                      "bg-[#007FFF]/5 border-b border-[#007FFF]/10",
                  )}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Checkbox
                      checked={fmt.enabled}
                      onCheckedChange={(checked) =>
                        updateFullSuiteFormat(
                          svc.key,
                          fmt.id,
                          checked as boolean,
                        )
                      }
                      className={cn(
                        "data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]",
                        !fmt.enabled && "border-zinc-300",
                      )}
                    />

                    {fmt.isCustom ? (
                      <Input
                        value={fmt.label}
                        onChange={(e) =>
                          updateFullSuiteMixFormatLabel(
                            svc.key,
                            fmt.id,
                            e.target.value,
                          )
                        }
                        onClick={(e) => e.stopPropagation()}
                        className="h-8 w-full max-w-[200px] text-[14px] font-medium bg-white border-zinc-200 focus-visible:ring-[#007FFF]"
                        placeholder="Format Name"
                      />
                    ) : (
                      <span
                        className={cn(
                          "text-[14px] font-medium",
                          fmt.enabled ? "text-[#007FFF]" : "text-zinc-600",
                        )}
                      >
                        {fmt.label}
                      </span>
                    )}
                  </div>

                  {fmt.isCustom && (
                    <Button
                      type="button"
                      onClick={() => deleteFullSuiteMixFormat(svc.key, fmt.id)}
                      className="h-8 w-8 rounded-md flex items-center justify-center bg-transparent text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors ml-2"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Format Details (Inputs) */}
                {fmt.enabled && (
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-1 duration-200">
                    <div className="space-y-1.5">
                      <Label className="text-[12px] font-medium text-zinc-500 uppercase tracking-wide">
                        Max Duration
                      </Label>
                      <div className="relative">
                        <Input
                          value={fmt.maxMinutes}
                          onChange={(e) =>
                            updateFullSuiteMixFormatField(
                              svc.key,
                              fmt.id,
                              "maxMinutes",
                              e.target.value,
                            )
                          }
                          className="pl-3 pr-14 h-9 border-zinc-200 focus-visible:ring-[#007FFF] text-[13px]"
                          placeholder="150"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-zinc-400">
                          mins
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[12px] font-medium text-zinc-500 uppercase tracking-wide">
                        Allocated Value
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                          ₹
                        </span>
                        <Input
                          value={fmt.price}
                          onChange={(e) =>
                            updateFullSuiteMixFormatField(
                              svc.key,
                              fmt.id,
                              "price",
                              e.target.value,
                            )
                          }
                          className="pl-7 h-9 border-zinc-200 focus-visible:ring-[#007FFF] text-[13px]"
                          placeholder="350,000"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addFullSuiteMixFormat(svc.key)}
              className="w-full border-dashed border-zinc-300 text-zinc-500 hover:text-[#007FFF] hover:border-[#007FFF] hover:bg-[#007FFF]/5"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Mixing Format
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
