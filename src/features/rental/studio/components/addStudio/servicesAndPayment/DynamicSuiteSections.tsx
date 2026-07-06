"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  DynamicFieldConfig,
  DynamicNestedVariant,
  DynamicSuiteSection,
  ServicePricing,
} from "../../../types/addStudio";
import { genId } from "../../../config/addStudio";
import { FullSuitHeader } from "./fullSuite/FullSuitHeader";
import { cn } from "@/lib/utils";
import { Dispatch, SetStateAction } from "react";
import { LucideIcon, Mic2, Monitor, Music, Palette, Plus, Sliders, Trash2, Volume2 } from "lucide-react";

type SuiteSectionIconStyle = {
  Icon: LucideIcon;
  bgClass: string;
  textClass: string;
  subtitle?: string;
};

function resolveSuiteSectionIcon(
  code: string,
  name: string,
): SuiteSectionIconStyle {
  const key = `${code} ${name}`.toLowerCase();

  if (/dubbing/.test(key)) {
    return {
      Icon: Mic2,
      bgClass: "bg-violet-50",
      textClass: "text-violet-600",
      subtitle: "Complete Package Allocation",
    };
  }
  if (/offline/.test(key)) {
    return {
      Icon: Monitor,
      bgClass: "bg-zinc-50",
      textClass: "text-zinc-600",
      subtitle: "Full Feature Edit",
    };
  }
  if (/di|color|grad/.test(key)) {
    return {
      Icon: Palette,
      bgClass: "bg-pink-50",
      textClass: "text-pink-600",
      subtitle: "Theatrical Grade",
    };
  }
  if (/song|sound_recording/.test(key)) {
    return {
      Icon: Music,
      bgClass: "bg-pink-50",
      textClass: "text-pink-600",
      subtitle: "Album Package Allocation",
    };
  }
  if (/sound_design|sound design|sfx/.test(key)) {
    return {
      Icon: Volume2,
      bgClass: "bg-emerald-50",
      textClass: "text-emerald-600",
      subtitle: "Feature Length Allocation",
    };
  }
  if (/mix|master/.test(key)) {
    return {
      Icon: Sliders,
      bgClass: "bg-amber-50",
      textClass: "text-amber-600",
      subtitle: "Surround & Atmos Allocation",
    };
  }

  return {
    Icon: Sliders,
    bgClass: "bg-amber-50",
    textClass: "text-amber-600",
  };
}

const gridColsMap: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};

type DynamicSuiteSectionsProps = {
  serviceKey: string;
  pricing: ServicePricing;
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
};

function createCustomNestedVariant(
  template?: DynamicNestedVariant,
): DynamicNestedVariant {
  const fieldConfigs: DynamicFieldConfig[] =
    template?.fieldConfigs?.length
      ? template.fieldConfigs
      : [
          {
            name: "max_duration",
            type: "number",
            unit: "mins",
            label: "Max Duration",
          },
        ];

  return {
    id: genId(),
    code: `custom_${genId()}`,
    name: "New Format",
    enabled: true,
    isCustom: true,
    fieldConfigs,
    fields: Object.fromEntries(fieldConfigs.map((config) => [config.name, ""])),
    allocatedValue: "",
  };
}

function DynamicFieldInput({
  config,
  value,
  onChange,
}: {
  config: DynamicFieldConfig;
  value: string;
  onChange: (value: string) => void;
}) {
  const showCurrency =
    config.type === "number" &&
    config.unit !== "mins" &&
    config.unit !== "hrs" &&
    config.unit !== "days" &&
    config.unit !== "songs";

  return (
    <div className="space-y-1.5">
      <Label className="text-[12px] font-medium text-zinc-500 uppercase tracking-wide">
        {config.label}
      </Label>
      <div className="relative">
        {showCurrency ? (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
            ₹
          </span>
        ) : null}
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "h-9 border-zinc-200 focus-visible:ring-[#007FFF] text-[13px]",
            showCurrency ? "pl-7" : "pl-3",
            config.unit ? "pr-14" : "",
          )}
          placeholder="0"
        />
        {config.unit ? (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-zinc-400">
            {config.unit}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function AllocatedValueInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[12px] font-medium text-zinc-500 uppercase tracking-wide">
        Allocated Value
      </Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
          ₹
        </span>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pl-7 h-9 border-zinc-200 focus-visible:ring-[#007FFF] text-[13px]"
          placeholder="0"
        />
      </div>
    </div>
  );
}

export const DynamicSuiteSections = ({
  serviceKey,
  pricing,
  setServices,
}: DynamicSuiteSectionsProps) => {
  const sections = pricing.suiteSections ?? [];

  const updateSections = (
    updater: (sections: DynamicSuiteSection[]) => DynamicSuiteSection[],
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        suiteSections: updater(prev[serviceKey].suiteSections ?? []),
      },
    }));
  };

  if (sections.length === 0) return null;

  return (
    <div className="space-y-6">
      <FullSuitHeader />

      {sections.map((section, sectionIndex) => {
        const hasNestedVariants = (section.nestedVariants?.length ?? 0) > 0;
        const { Icon, bgClass, textClass, subtitle } = resolveSuiteSectionIcon(
          section.code,
          section.name,
        );

        return (
          <div
            key={section.rateTypeId}
            className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center",
                    bgClass,
                    textClass,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-[15px] font-semibold text-zinc-900">
                    {section.name}
                  </h4>
                  {section.description?.trim() || subtitle ? (
                    <p className="text-[13px] text-zinc-500">
                      {section.description?.trim() || subtitle}
                    </p>
                  ) : null}
                </div>
              </div>
              <Switch
                checked={section.enabled}
                onCheckedChange={(enabled) =>
                  updateSections((items) =>
                    items.map((item, index) =>
                      index === sectionIndex ? { ...item, enabled } : item,
                    ),
                  )
                }
                className="data-[state=checked]:bg-[#007FFF] bg-[#CCCED4]"
              />
            </div>

            {!hasNestedVariants && (
              <div
                className={cn(
                  "grid grid-cols-1 gap-4 animate-in fade-in slide-in-from-top-2",
                  gridColsMap[section.fieldConfigs.length + 1] || "md:grid-cols-2",
                  !section.enabled && "opacity-60 pointer-events-none",
                )}
              >
                {section.fieldConfigs.map((config) => (
                  <DynamicFieldInput
                    key={config.name}
                    config={config}
                    value={section.fields[config.name] ?? ""}
                    onChange={(next) =>
                      updateSections((items) =>
                        items.map((item, index) =>
                          index === sectionIndex
                            ? {
                                ...item,
                                fields: { ...item.fields, [config.name]: next },
                              }
                            : item,
                        ),
                      )
                    }
                  />
                ))}
                <AllocatedValueInput
                  value={section.allocatedValue}
                  onChange={(next) =>
                    updateSections((items) =>
                      items.map((item, index) =>
                        index === sectionIndex
                          ? { ...item, allocatedValue: next }
                          : item,
                      ),
                    )
                  }
                />
              </div>
            )}

            {hasNestedVariants && (
              <div
                className={cn(
                  "space-y-4 animate-in fade-in slide-in-from-top-2",
                  !section.enabled && "opacity-60 pointer-events-none",
                )}
              >
                <p className="text-[13px] font-medium text-zinc-700">
                  Supported Formats & Allocations
                </p>
                <div className="space-y-3">
                  {section.nestedVariants?.map((variant, variantIndex) => (
                    <div
                      key={variant.id}
                      className={cn(
                        "rounded-lg border transition-all overflow-hidden",
                        variant.enabled
                          ? "bg-white border-[#007FFF]/30 shadow-sm"
                          : "bg-zinc-50 border-zinc-200",
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center justify-between px-4 py-3",
                          variant.enabled &&
                            "bg-[#007FFF]/5 border-b border-[#007FFF]/10",
                        )}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <Checkbox
                            checked={variant.enabled}
                            onCheckedChange={(checked) =>
                              updateSections((items) =>
                                items.map((item, index) =>
                                  index === sectionIndex
                                    ? {
                                        ...item,
                                        nestedVariants: item.nestedVariants?.map(
                                          (nested, nestedIndex) =>
                                            nestedIndex === variantIndex
                                              ? {
                                                  ...nested,
                                                  enabled: Boolean(checked),
                                                }
                                              : nested,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                            className={cn(
                              "data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]",
                              !variant.enabled && "border-zinc-300",
                            )}
                          />

                          {variant.isCustom ? (
                            <Input
                              value={variant.name}
                              onChange={(e) =>
                                updateSections((items) =>
                                  items.map((item, index) =>
                                    index === sectionIndex
                                      ? {
                                          ...item,
                                          nestedVariants:
                                            item.nestedVariants?.map(
                                              (nested, nestedIndex) =>
                                                nestedIndex === variantIndex
                                                  ? {
                                                      ...nested,
                                                      name: e.target.value,
                                                    }
                                                  : nested,
                                            ),
                                        }
                                      : item,
                                  ),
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
                                variant.enabled
                                  ? "text-[#007FFF]"
                                  : "text-zinc-600",
                              )}
                            >
                              {variant.name}
                            </span>
                          )}
                        </div>

                        {variant.isCustom && (
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() =>
                              updateSections((items) =>
                                items.map((item, index) =>
                                  index === sectionIndex
                                    ? {
                                        ...item,
                                        nestedVariants:
                                          item.nestedVariants?.filter(
                                            (_, nestedIndex) =>
                                              nestedIndex !== variantIndex,
                                          ),
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="h-8 w-8 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors ml-2"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      {variant.enabled && (
                        <div className={cn(
                          "p-4 grid grid-cols-1 gap-4 animate-in slide-in-from-top-1 duration-200",
                          gridColsMap[variant.fieldConfigs.length + 1] || "md:grid-cols-2"
                        )}>
                          {variant.fieldConfigs.map((config) => (
                            <DynamicFieldInput
                              key={config.name}
                              config={config}
                              value={variant.fields[config.name] ?? ""}
                              onChange={(next) =>
                                updateSections((items) =>
                                  items.map((item, index) =>
                                    index === sectionIndex
                                      ? {
                                          ...item,
                                          nestedVariants:
                                            item.nestedVariants?.map(
                                              (nested, nestedIndex) =>
                                                nestedIndex === variantIndex
                                                  ? {
                                                      ...nested,
                                                      fields: {
                                                        ...nested.fields,
                                                        [config.name]: next,
                                                      },
                                                    }
                                                  : nested,
                                            ),
                                        }
                                      : item,
                                  ),
                                )
                              }
                            />
                          ))}
                          <AllocatedValueInput
                            value={variant.allocatedValue}
                            onChange={(next) =>
                              updateSections((items) =>
                                items.map((item, index) =>
                                  index === sectionIndex
                                    ? {
                                        ...item,
                                        nestedVariants: item.nestedVariants?.map(
                                          (nested, nestedIndex) =>
                                            nestedIndex === variantIndex
                                              ? {
                                                  ...nested,
                                                  allocatedValue: next,
                                                }
                                              : nested,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateSections((items) =>
                      items.map((item, index) =>
                        index === sectionIndex
                          ? {
                              ...item,
                              nestedVariants: [
                                ...(item.nestedVariants ?? []),
                                createCustomNestedVariant(
                                  item.nestedVariants?.[0],
                                ),
                              ],
                            }
                          : item,
                      ),
                    )
                  }
                  className="w-full border-dashed border-zinc-300 text-zinc-500 hover:text-[#007FFF] hover:border-[#007FFF] hover:bg-[#007FFF]/5"
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Mixing Format
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
