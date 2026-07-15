"use client";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  DynSection,
  LayoutItem,
  ServicePricing,
  StudioType,
  WorkstationItem,
} from "../../types/addStudio";
import {
  buildServicesForStudioType,
  getServiceOptionsForFields,
  mergeServicesFromFields,
  stampServiceIds,
} from "../../utils/addStudio";
import {
  defaultLayouts,
  defaultWorkstations,
  getStudioTypeCardSubtitle,
  RentalCategoryItem,
  resolveStudioTypeFromCategory,
  typeIcons,
} from "../../config/addStudio";
import { ServiceDisplayItem } from "../../utils/serviceFields";
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useMemo, useRef } from "react";
import { Check, Layers } from "lucide-react";
import SectionHeader from "../SectionHeader";

type RentalCategoriesResponse = {
  data?: {
    results?: RentalCategoryItem[];
  };
};

type TypeCardsProps = {
  studioType: StudioType;
  setStudioType: (type: StudioType) => void;
  subType: string[];
  setSubType: (subType: string[]) => void;
  setSelectedIntegrations: (integrations: string[]) => void;
  setLayoutItems: (items: LayoutItem[]) => void;
  setWorkstationItems: (items: WorkstationItem[]) => void;
  setExpandedService: (service: string | null) => void;
  setEquipmentSections: (sections: DynSection[]) => void;
  setEditingSectionHeader: (id: string | null) => void;
  setEditingFieldMap: (map: Record<string, boolean>) => void;
  setNewFieldSectionId: (id: string | null) => void;
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
  data: RentalCategoriesResponse | undefined;
  serviceFields: unknown;
  /** When provided, owns create/edit type-switch behavior (draft cache). */
  onStudioTypeChange?: (type: StudioType) => void;
  pendingTypeRef?: MutableRefObject<StudioType | null>;
};

export const TypeCards = ({
  studioType,
  setStudioType,
  subType,
  setSubType,
  setSelectedIntegrations,
  setLayoutItems,
  setWorkstationItems,
  setExpandedService,
  setEquipmentSections,
  setEditingSectionHeader,
  setEditingFieldMap,
  setNewFieldSectionId,
  setServices,
  serviceFields,
  data,
  onStudioTypeChange,
  pendingTypeRef: pendingTypeRefProp,
}: TypeCardsProps) => {
  const studioCategories = data?.data?.results ?? [];
  const serviceOptions = useMemo(
    () => getServiceOptionsForFields(serviceFields, studioType),
    [serviceFields, studioType],
  );
  const localPendingTypeRef = useRef<StudioType | null>(null);
  const pendingTypeRef = pendingTypeRefProp ?? localPendingTypeRef;

  const handleTypeChange = (type: StudioType) => {
    if (type === studioType) return;

    if (onStudioTypeChange) {
      onStudioTypeChange(type);
      return;
    }

    pendingTypeRef.current = type;
    setStudioType(type);
    setSubType([]);
    setSelectedIntegrations([]);
    setLayoutItems(defaultLayouts[type] ?? []);
    setWorkstationItems(defaultWorkstations[type] ?? []);
    setServices({});
    setExpandedService(null);
    setEquipmentSections([]);
    setEditingSectionHeader(null);
    setEditingFieldMap({});
    setNewFieldSectionId(null);
  };

  useEffect(() => {
    const built = buildServicesForStudioType(studioType, serviceFields);
    if (Object.keys(built).length === 0) return;

    setServices((prev) => {
      if (pendingTypeRef.current === studioType) {
        pendingTypeRef.current = null;
        return built;
      }
      return mergeServicesFromFields(prev, serviceFields, studioType);
    });
  }, [serviceFields, studioType, setServices]);

  const syncServicesWithSubType = (
    nextSubType: string[],
    options: ServiceDisplayItem[],
  ) => {
    setServices((prev) => {
      const updated = { ...prev };
      options.forEach((item) => {
        if (!updated[item.formKey]) return;
        updated[item.formKey] = {
          ...updated[item.formKey],
          enabled: nextSubType.includes(item.value),
        };
      });
      return stampServiceIds(updated, serviceFields, studioType);
    });
  };

  const toggleSubType = (val: string) => {
    const allItems = serviceOptions;
    const fullOption = allItems.find((item) => item.isFullOption);
    const individualOptions = allItems
      .filter((item) => !item.isFullOption)
      .map((item) => item.value);

    let next: string[];

    if (fullOption && val === fullOption.value) {
      if (subType.includes(val)) {
        next = [];
      } else {
        next = allItems.map((item) => item.value);
      }
    } else {
      next = subType.includes(val)
        ? subType.filter((v) => v !== val)
        : [...subType, val];
      if (fullOption) {
        const allIndividualsSelected = individualOptions.every((v) =>
          next.includes(v),
        );
        if (allIndividualsSelected && !next.includes(fullOption.value)) {
          next.push(fullOption.value);
        } else if (!allIndividualsSelected && next.includes(fullOption.value)) {
          const idx = next.indexOf(fullOption.value);
          if (idx > -1) next.splice(idx, 1);
        }
      }
    }

    setSubType(next);
    syncServicesWithSubType(next, allItems);
  };

  return (
    <div className="px-5 pt-5 pb-3 shrink-0">
      <section
        id="section-type"
        className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden"
      >
        <div className="relative z-10 border-b border-zinc-100 bg-white px-5 py-4 shadow-[0_4px_20px_-12px_rgba(0,0,0,0.06)]">
          <SectionHeader
            icon={Layers}
            title="Type & Category"
            subtitle="Select your studio type and specialization"
          />
        </div>

        <div className="bg-zinc-50/40 p-5 space-y-5">
          {/* Type Cards */}
          <div className="space-y-2">
            <Label className="pl-1 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Studio Type
            </Label>
            <div className="flex flex-wrap gap-2.5">
              {studioCategories.map((category) => {
                const type = resolveStudioTypeFromCategory(category);
                const Icon = typeIcons[type];
                const isSelected = studioType === type;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleTypeChange(type)}
                    className={cn(
                      "relative flex items-center gap-3 rounded-[10px] border p-3 text-left transition-all duration-200 outline-none group flex-1 min-w-[240px] max-w-[320px]",
                      isSelected
                        ? "border-[#007FFF] ring-1 ring-[#007FFF] bg-zinc-50"
                        : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors",
                        isSelected
                          ? "bg-white border-zinc-200 text-zinc-900"
                          : "bg-zinc-50 border-zinc-100 text-zinc-400 group-hover:text-zinc-600",
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold leading-none tracking-tight text-[14px] text-zinc-900">
                          {category.name}
                        </p>
                        {isSelected && (
                          <span className="inline-flex items-center rounded-md border border-[#007FFF]/30 bg-[#007FFF]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#007FFF]">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="font-medium truncate text-[12px] text-zinc-500">
                        {getStudioTypeCardSubtitle(category, type)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Choose Services */}
          <div className="space-y-2">
            <Label className="pl-1 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Services
            </Label>

            <div className="grid grid-cols-2 gap-2.5">
              {serviceOptions.length === 0 ? (
                <p className="col-span-2 px-1 text-[12px] text-zinc-400">
                  No services available for this studio type yet.
                </p>
              ) : (
                serviceOptions.map((item) => {
                  const isSelected = subType.includes(item.value);
                  return (
                    <button
                      key={`${item.code}-${item.value}`}
                      type="button"
                      onClick={() => toggleSubType(item.value)}
                      className={cn(
                        "relative flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 outline-none group",
                        isSelected
                          ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                          : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50",
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                          isSelected
                            ? "border-[#007FFF] bg-[#007FFF] shadow-sm scale-105"
                            : "border-zinc-300 bg-white group-hover:border-zinc-400",
                        )}
                      >
                        {isSelected && (
                          <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "font-semibold leading-tight tracking-tight text-[14px]",
                            isSelected ? "text-[#007FFF]" : "text-zinc-700",
                          )}
                        >
                          {item.label}
                        </p>
                        {item.description ? (
                          <p
                            className={cn(
                              "mt-0.5 truncate text-[12px]",
                              isSelected ? "text-[#007FFF]/80" : "text-zinc-400",
                            )}
                          >
                            {item.description}
                          </p>
                        ) : null}
                      </div>

                      {item.isFullOption && (
                        <span
                          className={cn(
                            "absolute -top-2 right-2 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider rounded-full border shadow-sm",
                            isSelected
                              ? "bg-[#007FFF] text-white border-[#007FFF]"
                              : "bg-zinc-100 text-zinc-500 border-zinc-200",
                          )}
                        >
                          All-in-one
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
