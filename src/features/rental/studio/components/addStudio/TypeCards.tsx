"use client";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  DynSection,
  LayoutItem,
  ServicePricing,
  StudioType,
  subtypeDetailConfig,
  WorkstationItem,
} from "../../types/addStudio";
import { buildServiceConfig, stampServiceIds } from "../../utils/addStudio";
import { defaultLayouts, defaultWorkstations, serviceConfig } from "../../config/addStudio";
import { Dispatch, SetStateAction } from "react";
import { Check, Layers, Mic2, Video } from "lucide-react";
import SectionHeader from "../SectionHeader";
import { useGetServicesField, useRentalCategories } from "../../api/queries";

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
  data: any;
  serviceFields: any;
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
}: TypeCardsProps) => {
  const typeIcons: Record<StudioType, typeof Mic2> = {
    Audio: Mic2,
    Video: Video,
  };

  const handleTypeChange = (type: StudioType) => {
    setStudioType(type);
    setSubType([]);
    setSelectedIntegrations([]);
    setLayoutItems(defaultLayouts[type]);
    setWorkstationItems(defaultWorkstations[type]);

    const services = stampServiceIds(buildServiceConfig(type), serviceFields, type);

    setServices(services);
    setExpandedService(null);
    setEquipmentSections([]);
    setEditingSectionHeader(null);
    setEditingFieldMap({});
    setNewFieldSectionId(null);
  };

  const syncServicesWithSubType = (nextSubType: string[]) => {
    setServices((prev) => {
      const updated = { ...prev };
      serviceConfig[studioType].forEach((svc, index) => {
        const subTypeValue = subtypeDetailConfig[studioType][index]?.value;
        if (!subTypeValue) return;

        updated[svc.key] = {
          ...updated[svc.key],
          enabled: nextSubType.includes(subTypeValue),
        };
      });
      return stampServiceIds(updated, serviceFields, studioType);
    });
  };

  const toggleSubType = (val: string) => {
    const allItems = subtypeDetailConfig[studioType];
    const fullOption = allItems.find((i) => /full/i.test(i.value));
    const individualOptions = allItems
      .filter((i) => !/full/i.test(i.value))
      .map((i) => i.value);

    let next: string[];

    if (fullOption && val === fullOption.value) {
      if (subType.includes(val)) {
        next = [];
      } else {
        next = allItems.map((i) => i.value);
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
    syncServicesWithSubType(next);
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
            <div className="grid grid-cols-3 gap-2.5">
              {(["Audio", "Video"] as StudioType[]).map((type) => {
                const Icon = typeIcons[type];
                const isSelected = studioType === type;
                return (
                  <button
                    key={type}
                    onClick={() => handleTypeChange(type)}
                    className={cn(
                      "relative flex items-center gap-3 rounded-[10px] border p-3 text-left transition-all duration-200 outline-none group",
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
                          {type}
                        </p>
                        {isSelected && (
                          <span className="inline-flex items-center rounded-md border border-[#007FFF]/30 bg-[#007FFF]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#007FFF]">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="font-medium truncate text-[12px] text-zinc-500">
                        {type?.includes("Audio")
                          ? "Recording & Mix"
                          : "Production & Post"}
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

            {/* Info header card */}

            {/* Service cards grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {subtypeDetailConfig[studioType].map((item) => {
                const isSelected = subType.includes(item.value);
                const isFullOption = /full/i.test(item.value);
                return (
                  <button
                    key={item.value}
                    onClick={() => toggleSubType(item.value)}
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 outline-none group",
                      isSelected
                        ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                        : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50",
                    )}
                  >
                    {/* Checkbox circle */}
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

                    {/* Text */}
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "font-semibold leading-tight tracking-tight text-[14px]",
                          isSelected ? "text-[#007FFF]" : "text-zinc-700",
                        )}
                      >
                        {item.label}
                      </p>
                      <p
                        className={cn(
                          "mt-0.5 truncate text-[12px]",
                          isSelected ? "text-[#007FFF]/80" : "text-zinc-400",
                        )}
                      >
                        {item.description}
                      </p>
                    </div>

                    {/* Full suite badge */}
                    {isFullOption && (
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
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
