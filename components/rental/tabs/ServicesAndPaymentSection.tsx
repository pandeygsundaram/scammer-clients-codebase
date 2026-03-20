"use client";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  DeliverableItem,
  FullSuiteConfig,
  MixFormatPricing,
  ServicePricing,
  StudioType,
} from "@/types/rental";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Film,
  Info,
  Mic2,
  Monitor,
  Music,
  Palette,
  Pencil,
  Percent,
  Plus,
  Sliders,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { Button } from "../Button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ServicesAndPaymentSectionProps {
  serviceConfig: Record<
    StudioType,
    {
      key: string;
      label: string;
      description: string;
    }[]
  >;
  studioType: StudioType;
  services: Record<string, ServicePricing>;
  expandedService: string | null;
  setExpandedService: (key: string | null) => void;
  updateService: (key: string, field: keyof ServicePricing, value: any) => void;
  updateFullSuiteConfig: (
    serviceKey: string,
    section: keyof FullSuiteConfig,
    field: string,
    value: any,
  ) => void;
  updateFullSuiteFormat: (
    serviceKey: string,
    formatId: string,
    field: "enabled" | "price" | "maxMinutes",
    value: boolean,
  ) => void;
  updateFullSuiteMixFormatLabel: (
    serviceKey: string,
    formatId: string,
    label: string,
  ) => void;
  deleteFullSuiteMixFormat: (serviceKey: string, formatId: string) => void;
  updateFullSuiteMixFormatField: (
    serviceKey: string,
    formatId: string,
    field: "price" | "maxMinutes",
    value: string,
  ) => void;
  addFullSuiteMixFormat: (serviceKey: string) => void;
  addDeliverable: (serviceKey: string, formatId?: string) => void;
  updateDeliverable: (
    serviceKey: string,
    id: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => void;
  deleteDeliverable: (serviceKey: string, id: string) => void;
  updateMixFormat: (
    serviceKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: any,
  ) => void;
  deleteMixFormat: (serviceKey: string, formatId: string) => void;
  addMixFormatDiscountTier: (serviceKey: string, formatId: string) => void;
  updateMixFormatDiscountTier: (
    serviceKey: string,
    formatId: string,
    tierId: string,
    field: "percentOff" | "quantity" | "unit",
    value: string,
  ) => void;
  removeMixFormatDiscountTier: (
    serviceKey: string,
    formatId: string,
    tierId: string,
  ) => void;
  addMixDeliverable: (serviceKey: string, formatId: string) => void;
  updateMixDeliverable: (
    serviceKey: string,
    formatId: string,
    deliverableId: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => void;
  addMixFormat: (serviceKey: string) => void;
  updateDiscountTier: (
    serviceKey: string,
    tierId: string,
    field: "percentOff" | "days",
    value: string,
  ) => void;
  deleteMixDeliverable: (
    serviceKey: string,
    formatId: string,
    deliverableId: string,
  ) => void;
  addDiscountTier: (serviceKey: string) => void;
  removeDiscountTier: (serviceKey: string, tierId: string) => void;
}

export const ServicesAndPaymentSection = ({
  serviceConfig,
  studioType,
  services,
  expandedService,
  setExpandedService,
  updateService,
  updateFullSuiteConfig,
  updateFullSuiteFormat,
  updateFullSuiteMixFormatLabel,
  deleteFullSuiteMixFormat,
  updateFullSuiteMixFormatField,
  addFullSuiteMixFormat,
  addDeliverable,
  updateDeliverable,
  deleteDeliverable,
  updateMixFormat,
  deleteMixFormat,
  addMixFormatDiscountTier,
  updateMixFormatDiscountTier,
  removeMixFormatDiscountTier,
  addMixDeliverable,
  updateMixDeliverable,
  addMixFormat,
  updateDiscountTier,
  deleteMixDeliverable,
  addDiscountTier,
  removeDiscountTier,
}: ServicesAndPaymentSectionProps) => {
  return (
    <section id="section-pricing">
      <div className="space-y-3">
        {/* Active Services Summary */}
        {(() => {
          const enabledServices = serviceConfig?.[studioType].filter(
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

        {serviceConfig[studioType].map((svc) => {
          const pricing = services[svc.key];
          if (!pricing) return null;
          const isExpanded = expandedService === svc.key;

          return (
            <div
              key={svc.key}
              className="rounded-xl border border-zinc-200 overflow-hidden bg-white transition-all hover:border-zinc-300"
            >
              {/* Service Header */}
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
                        updateService(svc.key, "enabled", val);
                        if (val && !isExpanded) setExpandedService(svc.key);
                      }}
                      className="data-[state=checked]:bg-[#007FFF]"
                    />
                  </div>
                  <div
                    className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                      isExpanded
                        ? "bg-zinc-100 text-zinc-900"
                        : "text-zinc-300",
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

              {/* Service Body */}
              {isExpanded && (
                <div className="bg-white">
                  {!pricing.enabled ? (
                    // Disabled State Placeholder
                    <div className="flex flex-col items-center justify-center py-12 px-4 animate-in fade-in zoom-in-95 duration-200">
                      <div className="h-14 w-14 rounded-full bg-zinc-50 flex items-center justify-center mb-3">
                        <CreditCard className="h-6 w-6 text-zinc-300" />
                      </div>
                      <p className="text-[14px] font-medium text-zinc-400 text-center max-w-xs">
                        Enable this service to configure pricing & options
                      </p>
                    </div>
                  ) : (
                    // Enabled State Content
                    <div className="p-5 border-t border-zinc-100 animate-in fade-in slide-in-from-top-2 duration-200">
                      {/* Full Suite Configuration */}
                      {pricing.fullSuiteConfig ? (
                        <div className="space-y-6">
                          <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4 mb-6">
                            <div className="flex items-start gap-3">
                              <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-[14px] font-medium text-blue-900">
                                  Full Suite Bundle Configuration
                                </p>
                                <p className="text-[13px] text-blue-700 mt-1">
                                  Configure the default limits and pricing for
                                  the complete post-production package.
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-6">
                            {/* ─── AUDIO SUITE COMPONENTS ─── */}

                            {/* Dubbing Suite */}
                            {pricing.fullSuiteConfig.dubbing && (
                              <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
                                <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-violet-50 flex items-center justify-center text-violet-600">
                                      <Mic2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <h4 className="text-[15px] font-semibold text-zinc-900">
                                        Dubbing Suite
                                      </h4>
                                      <p className="text-[13px] text-zinc-500">
                                        Complete Package Allocation
                                      </p>
                                    </div>
                                  </div>
                                  <Switch
                                    checked={
                                      pricing.fullSuiteConfig.dubbing.enabled
                                    }
                                    onCheckedChange={(v) =>
                                      updateFullSuiteConfig(
                                        svc.key,
                                        "dubbing",
                                        "enabled",
                                        v,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                </div>

                                {pricing.fullSuiteConfig.dubbing.enabled && (
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Included Hours
                                      </label>
                                      <div className="relative">
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig.dubbing
                                              .includedHours
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "dubbing",
                                              "includedHours",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-3 pr-10 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="200"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          hrs
                                        </span>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Included Days
                                      </label>
                                      <div className="relative">
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig.dubbing
                                              .includedDays
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "dubbing",
                                              "includedDays",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-3 pr-10 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="25"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          days
                                        </span>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Allocated Value
                                      </label>
                                      <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig.dubbing
                                              .price
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "dubbing",
                                              "price",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="350,000"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Song Recording */}
                            {pricing.fullSuiteConfig.songRecording && (
                              <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
                                <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
                                      <Music className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <h4 className="text-[15px] font-semibold text-zinc-900">
                                        Song Recording
                                      </h4>
                                      <p className="text-[13px] text-zinc-500">
                                        Album Package Allocation
                                      </p>
                                    </div>
                                  </div>
                                  <Switch
                                    checked={
                                      pricing.fullSuiteConfig.songRecording
                                        .enabled
                                    }
                                    onCheckedChange={(v) =>
                                      updateFullSuiteConfig(
                                        svc.key,
                                        "songRecording",
                                        "enabled",
                                        v,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                </div>

                                {pricing.fullSuiteConfig.songRecording
                                  .enabled && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Number of Songs
                                      </label>
                                      <div className="relative">
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig
                                              .songRecording.songCount
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "songRecording",
                                              "songCount",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-3 pr-16 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="5"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          songs
                                        </span>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Allocated Value
                                      </label>
                                      <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig
                                              .songRecording.price
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "songRecording",
                                              "price",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="150,000"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Sound Design */}
                            {pricing.fullSuiteConfig.soundDesign && (
                              <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
                                <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                      <Volume2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <h4 className="text-[15px] font-semibold text-zinc-900">
                                        Sound Design (SFX)
                                      </h4>
                                      <p className="text-[13px] text-zinc-500">
                                        Feature Length Allocation
                                      </p>
                                    </div>
                                  </div>
                                  <Switch
                                    checked={
                                      pricing.fullSuiteConfig.soundDesign
                                        .enabled
                                    }
                                    onCheckedChange={(v) =>
                                      updateFullSuiteConfig(
                                        svc.key,
                                        "soundDesign",
                                        "enabled",
                                        v,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                </div>

                                {pricing.fullSuiteConfig.soundDesign
                                  .enabled && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Max Duration (Minutes)
                                      </label>
                                      <div className="relative">
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig.soundDesign
                                              .maxMinutes
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "soundDesign",
                                              "maxMinutes",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-3 pr-14 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="150"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          mins
                                        </span>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Allocated Value
                                      </label>
                                      <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig.soundDesign
                                              .price
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "soundDesign",
                                              "price",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="250,000"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Mix & Mastering */}
                            {pricing.fullSuiteConfig.mixMaster && (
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
                                    checked={
                                      pricing.fullSuiteConfig.mixMaster.enabled
                                    }
                                    onCheckedChange={(v) =>
                                      updateFullSuiteConfig(
                                        svc.key,
                                        "mixMaster",
                                        "enabled",
                                        v,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                </div>

                                {pricing.fullSuiteConfig.mixMaster.enabled && (
                                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                    <p className="text-[13px] font-medium text-zinc-700">
                                      Supported Formats & Allocations
                                    </p>

                                    <div className="space-y-3">
                                      {pricing.fullSuiteConfig.mixMaster.formats.map(
                                        (fmt) => (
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
                                                      "enabled",
                                                      checked as boolean,
                                                    )
                                                  }
                                                  className={cn(
                                                    "data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]",
                                                    !fmt.enabled &&
                                                      "border-zinc-300",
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
                                                    onClick={(e) =>
                                                      e.stopPropagation()
                                                    }
                                                    className="h-8 w-full max-w-[200px] text-[14px] font-medium bg-white border-zinc-200 focus-visible:ring-[#007FFF]"
                                                    placeholder="Format Name"
                                                  />
                                                ) : (
                                                  <span
                                                    className={cn(
                                                      "text-[14px] font-medium",
                                                      fmt.enabled
                                                        ? "text-[#007FFF]"
                                                        : "text-zinc-600",
                                                    )}
                                                  >
                                                    {fmt.label}
                                                  </span>
                                                )}
                                              </div>

                                              {fmt.isCustom && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    deleteFullSuiteMixFormat(
                                                      svc.key,
                                                      fmt.id,
                                                    )
                                                  }
                                                  className="h-8 w-8 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors ml-2"
                                                >
                                                  <Trash2 className="h-4 w-4" />
                                                </button>
                                              )}
                                            </div>

                                            {/* Format Details (Inputs) */}
                                            {fmt.enabled && (
                                              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-1 duration-200">
                                                <div className="space-y-1.5">
                                                  <label className="text-[12px] font-medium text-zinc-500 uppercase tracking-wide">
                                                    Max Duration
                                                  </label>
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
                                                  <label className="text-[12px] font-medium text-zinc-500 uppercase tracking-wide">
                                                    Allocated Value
                                                  </label>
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
                                        ),
                                      )}

                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          addFullSuiteMixFormat(svc.key)
                                        }
                                        className="w-full border-dashed border-zinc-300 text-zinc-500 hover:text-[#007FFF] hover:border-[#007FFF] hover:bg-[#007FFF]/5"
                                      >
                                        <Plus className="h-3.5 w-3.5 mr-1.5" />{" "}
                                        Add Mixing Format
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* ─── VIDEO SUITE COMPONENTS ─── */}

                            {/* Offline Editing */}
                            {pricing.fullSuiteConfig.offlineEditing && (
                              <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
                                <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-600">
                                      <Monitor className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <h4 className="text-[15px] font-semibold text-zinc-900">
                                        Offline Editing
                                      </h4>
                                      <p className="text-[13px] text-zinc-500">
                                        Full Feature Edit
                                      </p>
                                    </div>
                                  </div>
                                  <Switch
                                    checked={
                                      pricing.fullSuiteConfig.offlineEditing
                                        .enabled
                                    }
                                    onCheckedChange={(v) =>
                                      updateFullSuiteConfig(
                                        svc.key,
                                        "offlineEditing",
                                        "enabled",
                                        v,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                </div>
                                {pricing.fullSuiteConfig.offlineEditing
                                  .enabled && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Total Hours
                                      </label>
                                      <div className="relative">
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig
                                              .offlineEditing.totalHours
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "offlineEditing",
                                              "totalHours",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-3 pr-10 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="480"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          hrs
                                        </span>
                                      </div>
                                      {pricing.fullSuiteConfig.offlineEditing
                                        .totalHours &&
                                        !isNaN(
                                          Number(
                                            pricing.fullSuiteConfig
                                              .offlineEditing.totalHours,
                                          ),
                                        ) && (
                                          <p className="text-[11px] text-zinc-400 pl-1">
                                            ≈{" "}
                                            {(
                                              Number(
                                                pricing.fullSuiteConfig
                                                  .offlineEditing.totalHours,
                                              ) / 8
                                            ).toFixed(1)}{" "}
                                            Days (8h/day)
                                          </p>
                                        )}
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Allocated Value
                                      </label>
                                      <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig
                                              .offlineEditing.price
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "offlineEditing",
                                              "price",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="400,000"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* DI & Color Grading */}
                            {pricing.fullSuiteConfig.diColorGrading && (
                              <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm">
                                <div className="flex items-center justify-between mb-5 border-b border-zinc-100 pb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
                                      <Palette className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <h4 className="text-[15px] font-semibold text-zinc-900">
                                        DI & Color Grading
                                      </h4>
                                      <p className="text-[13px] text-zinc-500">
                                        Theatrical Grade
                                      </p>
                                    </div>
                                  </div>
                                  <Switch
                                    checked={
                                      pricing.fullSuiteConfig.diColorGrading
                                        .enabled
                                    }
                                    onCheckedChange={(v) =>
                                      updateFullSuiteConfig(
                                        svc.key,
                                        "diColorGrading",
                                        "enabled",
                                        v,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                </div>
                                {pricing.fullSuiteConfig.diColorGrading
                                  .enabled && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Total Minutes
                                      </label>
                                      <div className="relative">
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig
                                              .diColorGrading.totalMinutes
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "diColorGrading",
                                              "totalMinutes",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-3 pr-14 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="120"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          mins
                                        </span>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="text-[13px] font-medium text-zinc-700">
                                        Allocated Value
                                      </label>
                                      <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          value={
                                            pricing.fullSuiteConfig
                                              .diColorGrading.price
                                          }
                                          onChange={(e) =>
                                            updateFullSuiteConfig(
                                              svc.key,
                                              "diColorGrading",
                                              "price",
                                              e.target.value,
                                            )
                                          }
                                          className="pl-7 h-10 border-zinc-200 focus-visible:ring-[#007FFF]"
                                          placeholder="1,200,000"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm mt-6">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-sky-50 flex items-center justify-center shrink-0">
                                  <FileText className="h-4.5 w-4.5 text-sky-500" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="text-[14px] font-semibold text-zinc-900">
                                      Deliverables & Add-ons
                                    </p>
                                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                      50% BUNDLE SAVE
                                    </span>
                                  </div>
                                  <p className="text-[13px] text-zinc-500">
                                    Extra formats, stems, or services
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                className="h-9 text-[13px] gap-1.5 border-sky-200 text-sky-600 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 font-medium"
                                onClick={() => addDeliverable(svc.key)}
                              >
                                <Plus className="h-4 w-4" /> Add Item
                              </Button>
                            </div>

                            {pricing.deliverables.length === 0 ? (
                              <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
                                <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
                                <p className="text-[13px] text-zinc-400 font-medium">
                                  No additional deliverables configured
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {pricing.deliverables.map((item) => (
                                  <div
                                    key={item.id}
                                    className="group rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-300"
                                  >
                                    <div className="flex items-start gap-4">
                                      <div className="flex-1 space-y-3">
                                        <div className="flex items-start gap-3">
                                          <div className="flex-1">
                                            <Input
                                              value={item.heading}
                                              onChange={(e) =>
                                                updateDeliverable(
                                                  svc.key,
                                                  item.id,
                                                  "heading",
                                                  e.target.value,
                                                )
                                              }
                                              className="h-9 text-[14px] font-medium border-zinc-200 focus-visible:ring-[#007FFF] mb-2"
                                              placeholder="Item Name (e.g., M&E Stems)"
                                            />
                                            <Textarea
                                              value={item.description}
                                              onChange={(e) =>
                                                updateDeliverable(
                                                  svc.key,
                                                  item.id,
                                                  "description",
                                                  e.target.value,
                                                )
                                              }
                                              className="min-h-[60px] text-[13px] resize-none border-zinc-200 focus-visible:ring-[#007FFF]"
                                              placeholder="Description of what is included..."
                                            />
                                          </div>
                                          <div className="w-[120px] shrink-0">
                                            <div className="relative">
                                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                                ₹
                                              </span>
                                              <Input
                                                value={item.price}
                                                onChange={(e) =>
                                                  updateDeliverable(
                                                    svc.key,
                                                    item.id,
                                                    "price",
                                                    e.target.value,
                                                  )
                                                }
                                                className="pl-6 h-9 text-[13px] border-zinc-200 focus-visible:ring-[#007FFF]"
                                                placeholder="0"
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          deleteDeliverable(svc.key, item.id)
                                        }
                                        className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 mt-4 flex items-center justify-between">
                            <div>
                              <p className="text-[14px] font-semibold text-zinc-900">
                                Total Bundle Value
                              </p>
                              <p className="text-[12px] text-zinc-500">
                                Sum of all allocated components
                              </p>
                            </div>
                            <div className="text-[18px] font-bold text-zinc-900">
                              ₹{" "}
                              {(() => {
                                let total = 0;
                                // Audio Sum
                                if (pricing.fullSuiteConfig.dubbing)
                                  total += parseInt(
                                    pricing.fullSuiteConfig.dubbing.price.replace(
                                      /,/g,
                                      "",
                                    ) || "0",
                                  );
                                if (pricing.fullSuiteConfig.songRecording)
                                  total += parseInt(
                                    pricing.fullSuiteConfig.songRecording.price.replace(
                                      /,/g,
                                      "",
                                    ) || "0",
                                  );
                                if (pricing.fullSuiteConfig.soundDesign)
                                  total += parseInt(
                                    pricing.fullSuiteConfig.soundDesign.price.replace(
                                      /,/g,
                                      "",
                                    ) || "0",
                                  );
                                if (pricing.fullSuiteConfig.mixMaster)
                                  total +=
                                    pricing.fullSuiteConfig.mixMaster.formats.reduce(
                                      (acc, fmt) =>
                                        acc +
                                        (fmt.enabled
                                          ? parseInt(
                                              fmt.price.replace(/,/g, "") ||
                                                "0",
                                            )
                                          : 0),
                                      0,
                                    );

                                // Video Sum
                                if (pricing.fullSuiteConfig.offlineEditing)
                                  total += parseInt(
                                    pricing.fullSuiteConfig.offlineEditing.price.replace(
                                      /,/g,
                                      "",
                                    ) || "0",
                                  );
                                if (pricing.fullSuiteConfig.diColorGrading)
                                  total += parseInt(
                                    pricing.fullSuiteConfig.diColorGrading.price.replace(
                                      /,/g,
                                      "",
                                    ) || "0",
                                  );

                                // Deliverables
                                total += pricing.deliverables.reduce(
                                  (acc, item) =>
                                    acc +
                                    parseInt(
                                      item.price.replace(/,/g, "") || "0",
                                    ),
                                  0,
                                );

                                return total.toLocaleString();
                              })()}
                            </div>
                          </div>
                        </div>
                      ) : pricing.rateType === "mix_master" ? (
                        <div className="space-y-4">
                          {pricing.mixFormats?.map((format) => (
                            <div
                              key={format.id}
                              className="rounded-xl border border-zinc-200 overflow-hidden bg-white"
                            >
                              <div className="flex items-center justify-between px-4 py-3 bg-zinc-50 border-b border-zinc-100">
                                <div className="flex items-center gap-3">
                                  <Switch
                                    checked={format.enabled}
                                    onCheckedChange={(val) =>
                                      updateMixFormat(
                                        svc.key,
                                        format.id,
                                        "enabled",
                                        val,
                                      )
                                    }
                                    className="data-[state=checked]:bg-[#007FFF]"
                                  />
                                  {format.isCustom ? (
                                    <Input
                                      value={format.label}
                                      onChange={(e) =>
                                        updateMixFormat(
                                          svc.key,
                                          format.id,
                                          "label",
                                          e.target.value,
                                        )
                                      }
                                      className="h-8 w-40 text-[14px] font-semibold bg-white border-zinc-200 focus-visible:ring-[#007FFF]"
                                    />
                                  ) : (
                                    <span
                                      className={cn(
                                        "text-[14px] font-semibold",
                                        format.enabled
                                          ? "text-zinc-900"
                                          : "text-zinc-400",
                                      )}
                                    >
                                      {format.label}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {format.enabled && (
                                    <Badge
                                      variant="secondary"
                                      className="bg-emerald-50 text-emerald-700 border-emerald-100 px-2 py-0.5 text-[10px] font-medium"
                                    >
                                      Active
                                    </Badge>
                                  )}
                                  {format.isCustom && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        deleteMixFormat(svc.key, format.id)
                                      }
                                      className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {format.enabled && (
                                <div className="p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                                  {/* Hourly & Day Shift */}
                                  <div className="grid grid-cols-2 gap-4">
                                    {/* Hourly Rate */}
                                    <div className="rounded-xl border border-zinc-200 p-5">
                                      <div className="flex items-start gap-3 mb-6">
                                        <div className="h-9 w-9 rounded-full bg-[rgba(0,127,255,0.1)] flex items-center justify-center shrink-0">
                                          <Clock className="h-4.5 w-4.5 text-[#007FFF]" />
                                        </div>
                                        <div>
                                          <p className="text-[14px] font-semibold text-zinc-900">
                                            Hourly Rate
                                          </p>
                                          <p className="text-[13px] text-zinc-500">
                                            Per hour charge
                                          </p>
                                        </div>
                                      </div>
                                      <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          placeholder="0"
                                          value={format.hourlyRate}
                                          onChange={(e) =>
                                            updateMixFormat(
                                              svc.key,
                                              format.id,
                                              "hourlyRate",
                                              e.target.value,
                                            )
                                          }
                                          className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                        />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          / hr
                                        </span>
                                      </div>
                                    </div>

                                    {/* Day Shift */}
                                    <div className="rounded-xl border border-zinc-200 p-5">
                                      <div className="flex items-start gap-3 mb-5">
                                        <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                                          <Clock className="h-4.5 w-4.5 text-emerald-500" />
                                        </div>
                                        <div>
                                          <p className="text-[14px] text-zinc-900">
                                            <span className="font-semibold">
                                              Daily Rate
                                            </span>
                                            <span className="text-zinc-400 ml-1.5">
                                              ({format.dayShiftDuration || "8"}{" "}
                                              Hrs Shift)
                                            </span>
                                          </p>
                                          <p className="text-[13px] text-zinc-400">
                                            Per day charge
                                          </p>
                                        </div>
                                      </div>
                                      <div className="relative mb-4">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          placeholder="0"
                                          value={format.dayShiftRate}
                                          onChange={(e) =>
                                            updateMixFormat(
                                              svc.key,
                                              format.id,
                                              "dayShiftRate",
                                              e.target.value,
                                            )
                                          }
                                          className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                        />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          / day
                                        </span>
                                      </div>
                                      {/* Shift Duration Pills */}
                                      <div>
                                        <p className="text-[12px] text-zinc-400 mb-2.5">
                                          Shift Duration (Hours)
                                        </p>
                                        {/* Preset row */}
                                        <div className="flex items-center gap-2.5 mb-2.5">
                                          {["8", "12", "24"].map((h) => {
                                            const currentDur =
                                              format.dayShiftDuration || "8";
                                            const isPreset = [
                                              "8",
                                              "12",
                                              "24",
                                            ].includes(currentDur);
                                            const isSelected =
                                              isPreset && currentDur === h;
                                            return (
                                              <button
                                                key={h}
                                                type="button"
                                                onClick={() =>
                                                  updateMixFormat(
                                                    svc.key,
                                                    format.id,
                                                    "dayShiftDuration",
                                                    h,
                                                  )
                                                }
                                                className={cn(
                                                  "h-10 min-w-[72px] px-5 rounded-[8px] text-[13px] border transition-all duration-150",
                                                  isSelected
                                                    ? "border-[#007FFF] text-[#007FFF] bg-blue-50/50"
                                                    : "border-zinc-200 text-zinc-500 bg-white hover:border-zinc-300 hover:text-zinc-700",
                                                )}
                                              >
                                                {h}hrs
                                              </button>
                                            );
                                          })}
                                        </div>
                                        {/* Custom row */}
                                        {(() => {
                                          const currentDur =
                                            format.dayShiftDuration || "8";
                                          const isCustomActive = ![
                                            "8",
                                            "12",
                                            "24",
                                          ].includes(currentDur);
                                          if (isCustomActive) {
                                            return (
                                              <div className="flex items-center gap-2">
                                                <div className="relative flex items-center">
                                                  <Input
                                                    type="number"
                                                    min="1"
                                                    max="48"
                                                    value={currentDur}
                                                    onChange={(e) =>
                                                      updateMixFormat(
                                                        svc.key,
                                                        format.id,
                                                        "dayShiftDuration",
                                                        e.target.value,
                                                      )
                                                    }
                                                    className="h-10 w-[84px] text-[13px] text-center rounded-[8px] border-[#007FFF] text-[#007FFF] bg-blue-50/50 focus-visible:ring-[#007FFF] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                    placeholder="hrs"
                                                    autoFocus
                                                  />
                                                </div>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    updateMixFormat(
                                                      svc.key,
                                                      format.id,
                                                      "dayShiftDuration",
                                                      "8",
                                                    )
                                                  }
                                                  className="h-6 w-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
                                                >
                                                  <X className="h-3.5 w-3.5" />
                                                </button>
                                              </div>
                                            );
                                          }
                                          return (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateMixFormat(
                                                  svc.key,
                                                  format.id,
                                                  "dayShiftDuration",
                                                  "",
                                                )
                                              }
                                              className="h-10 px-4 rounded-[8px] text-[13px] border border-dashed border-zinc-300 text-zinc-400 bg-white hover:border-[#007FFF] hover:text-[#007FFF] transition-all duration-150 flex items-center gap-1.5 justify-center"
                                            >
                                              <Plus className="h-3.5 w-3.5" />
                                              Custom
                                            </button>
                                          );
                                        })()}
                                      </div>
                                    </div>

                                    {/* Per Minute Rate */}
                                    <div className="rounded-xl border border-zinc-200 p-5">
                                      <div className="flex items-start gap-3 mb-6">
                                        <div className="h-9 w-9 rounded-full bg-violet-50 flex items-center justify-center shrink-0">
                                          <Clock className="h-4.5 w-4.5 text-violet-500" />
                                        </div>
                                        <div>
                                          <p className="text-[14px] font-semibold text-zinc-900">
                                            Per Minute
                                          </p>
                                          <p className="text-[13px] text-zinc-500">
                                            Rate per minute
                                          </p>
                                        </div>
                                      </div>
                                      <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          placeholder="0"
                                          value={format.perMinuteRate}
                                          onChange={(e) =>
                                            updateMixFormat(
                                              svc.key,
                                              format.id,
                                              "perMinuteRate",
                                              e.target.value,
                                            )
                                          }
                                          className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                        />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          / min
                                        </span>
                                      </div>
                                    </div>

                                    {/* Per Reel Rate */}
                                    <div className="rounded-xl border border-zinc-200 p-5">
                                      <div className="flex items-start gap-3 mb-6">
                                        <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                                          <Film className="h-4.5 w-4.5 text-emerald-500" />
                                        </div>
                                        <div>
                                          <p className="text-[14px] font-semibold text-zinc-900">
                                            Per Reel
                                          </p>
                                          <p className="text-[13px] text-zinc-500">
                                            Rate per reel (~20 min)
                                          </p>
                                        </div>
                                      </div>
                                      <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                          ₹
                                        </span>
                                        <Input
                                          placeholder="0"
                                          value={format.perReelRate}
                                          onChange={(e) =>
                                            updateMixFormat(
                                              svc.key,
                                              format.id,
                                              "perReelRate",
                                              e.target.value,
                                            )
                                          }
                                          className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                        />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                          / reel
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Volume Discounts */}
                                  <div className="rounded-xl border border-zinc-200 p-5">
                                    <div className="flex items-center justify-between mb-4">
                                      <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-full bg-[rgba(16,185,129,0.1)] flex items-center justify-center shrink-0">
                                          <Percent className="h-4.5 w-4.5 text-emerald-500" />
                                        </div>
                                        <div>
                                          <p className="text-[14px] font-semibold text-zinc-900">
                                            Volume Discounts
                                          </p>
                                          <p className="text-[13px] text-zinc-500">
                                            Encourage multi-day bookings
                                          </p>
                                        </div>
                                      </div>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        className="h-9 text-[13px] gap-1.5 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 font-medium"
                                        onClick={() =>
                                          addMixFormatDiscountTier(
                                            svc.key,
                                            format.id,
                                          )
                                        }
                                      >
                                        <Plus className="h-4 w-4" /> Add Tier
                                      </Button>
                                    </div>

                                    {format.volumeDiscountTiers.length === 0 ? (
                                      <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
                                        <Percent className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
                                        <p className="text-[13px] text-zinc-400 font-medium">
                                          No discount tiers yet
                                        </p>
                                      </div>
                                    ) : (
                                      <div className="space-y-3">
                                        {format.volumeDiscountTiers.map(
                                          (tier) => (
                                            <div
                                              key={tier.id}
                                              className="flex items-center gap-3 rounded-lg bg-zinc-50 border border-zinc-100 px-4 py-3"
                                            >
                                              <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                                                Buy
                                              </span>
                                              <Input
                                                value={tier.quantity}
                                                onChange={(e) =>
                                                  updateMixFormatDiscountTier(
                                                    svc.key,
                                                    format.id,
                                                    tier.id,
                                                    "quantity",
                                                    e.target.value,
                                                  )
                                                }
                                                placeholder="0"
                                                className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                                              />

                                              <Select
                                                value={tier.unit || "days"}
                                                onValueChange={(val) =>
                                                  updateMixFormatDiscountTier(
                                                    svc.key,
                                                    format.id,
                                                    tier.id,
                                                    "unit",
                                                    val,
                                                  )
                                                }
                                              >
                                                <SelectTrigger className="h-9 w-[85px] text-[13px] bg-white border-zinc-200 focus:ring-[#007FFF]">
                                                  <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="days">
                                                    Days
                                                  </SelectItem>
                                                  <SelectItem value="reels">
                                                    Reels
                                                  </SelectItem>
                                                </SelectContent>
                                              </Select>

                                              <ChevronRight className="h-4 w-4 text-zinc-300 shrink-0 mx-2" />
                                              <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                                                Get
                                              </span>
                                              <Input
                                                value={tier.percentOff}
                                                onChange={(e) =>
                                                  updateMixFormatDiscountTier(
                                                    svc.key,
                                                    format.id,
                                                    tier.id,
                                                    "percentOff",
                                                    e.target.value,
                                                  )
                                                }
                                                placeholder="0"
                                                className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                                              />
                                              <span className="text-[13px] text-zinc-500 shrink-0">
                                                % Off
                                              </span>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  removeMixFormatDiscountTier(
                                                    svc.key,
                                                    format.id,
                                                    tier.id,
                                                  )
                                                }
                                                className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                                              >
                                                <X className="h-4 w-4" />
                                              </button>
                                            </div>
                                          ),
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Full Movie Package */}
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
                                          Flat rate for full-length feature film
                                          recording
                                        </p>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-[1.5fr,1fr] gap-4">
                                      <div className="space-y-2">
                                        <Label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider pl-1">
                                          Max Duration
                                        </Label>
                                        <div className="relative">
                                          <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                                          <Input
                                            placeholder="e.g. 2 hours"
                                            value={
                                              format.fullPackageMaxDuration
                                            }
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
                                  </div>

                                  {/* Deliverables & Add-ons */}
                                  <div className="rounded-xl border border-zinc-200 p-5">
                                    <div className="flex items-center justify-between mb-4">
                                      <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-full bg-sky-50 flex items-center justify-center shrink-0">
                                          <FileText className="h-4.5 w-4.5 text-sky-500" />
                                        </div>
                                        <div>
                                          <div className="flex items-center gap-2">
                                            <p className="text-[14px] font-semibold text-zinc-900">
                                              Deliverables & Add-ons
                                            </p>
                                          </div>
                                          <p className="text-[13px] text-zinc-500">
                                            Extra formats, stems, or services
                                          </p>
                                        </div>
                                      </div>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        className="h-9 text-[13px] gap-1.5 border-sky-200 text-sky-600 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 font-medium"
                                        onClick={() =>
                                          addMixDeliverable(svc.key, format.id)
                                        }
                                      >
                                        <Plus className="h-4 w-4" /> Add Item
                                      </Button>
                                    </div>

                                    {!format.deliverables ||
                                    format.deliverables.length === 0 ? (
                                      <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
                                        <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
                                        <p className="text-[13px] text-zinc-400 font-medium">
                                          No add-ons configured
                                        </p>
                                      </div>
                                    ) : (
                                      <div className="space-y-3">
                                        {format.deliverables.map((item) => (
                                          <div
                                            key={item.id}
                                            className="rounded-lg border border-zinc-200 bg-zinc-50/50 p-3"
                                          >
                                            <div className="flex gap-3">
                                              <div className="flex-1 space-y-2">
                                                <Input
                                                  value={item.heading}
                                                  onChange={(e) =>
                                                    updateMixDeliverable(
                                                      svc.key,
                                                      format.id,
                                                      item.id,
                                                      "heading",
                                                      e.target.value,
                                                    )
                                                  }
                                                  placeholder="Item Name (e.g. 5.1 Stems)"
                                                  className="h-9 text-[14px] font-medium bg-white focus-visible:ring-[#007FFF]"
                                                />
                                                <Input
                                                  value={item.description}
                                                  onChange={(e) =>
                                                    updateMixDeliverable(
                                                      svc.key,
                                                      format.id,
                                                      item.id,
                                                      "description",
                                                      e.target.value,
                                                    )
                                                  }
                                                  placeholder="Description"
                                                  className="h-9 text-[13px] bg-white text-zinc-600 focus-visible:ring-[#007FFF]"
                                                />
                                              </div>
                                              <div className="w-[120px] space-y-2 shrink-0">
                                                <div className="relative">
                                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                                                    ₹
                                                  </span>
                                                  <Input
                                                    value={item.price}
                                                    onChange={(e) =>
                                                      updateMixDeliverable(
                                                        svc.key,
                                                        format.id,
                                                        item.id,
                                                        "price",
                                                        e.target.value,
                                                      )
                                                    }
                                                    placeholder="0"
                                                    className="h-9 pl-7 text-[14px] bg-white focus-visible:ring-[#007FFF]"
                                                  />
                                                </div>
                                                <Button
                                                  type="button"
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() =>
                                                    deleteMixDeliverable(
                                                      svc.key,
                                                      format.id,
                                                      item.id,
                                                    )
                                                  }
                                                  className="w-full h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                                >
                                                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />{" "}
                                                  Remove
                                                </Button>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}

                          <Button
                            type="button"
                            variant="outline"
                            className="w-full border-dashed border-zinc-300 text-zinc-500 hover:border-[#007FFF] hover:text-[#007FFF] hover:bg-[#007FFF]/5 h-11"
                            onClick={() => addMixFormat(svc.key)}
                          >
                            <Plus className="h-4 w-4 mr-2" /> Add Mixing Format
                          </Button>
                        </div>
                      ) : (
                        /* Standard or Minute/Reel Pricing (Existing Code) */
                        <>
                          {/* Top Row: Rate Inputs */}
                          <div className="grid grid-cols-2 gap-4">
                            {pricing.rateType === "minute_reel" ? (
                              <>
                                {/* Per Minute Rate Card */}
                                <div className="rounded-xl border border-zinc-200 p-5">
                                  <div className="flex items-start gap-3 mb-6">
                                    <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                      <Clock className="h-4.5 w-4.5 text-[#007FFF]" />
                                    </div>
                                    <div>
                                      <p className="text-[14px] font-semibold text-zinc-900">
                                        Per Minute
                                      </p>
                                      <p className="text-[13px] text-zinc-500">
                                        Rate per minute of footage
                                      </p>
                                    </div>
                                  </div>
                                  <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                      ₹
                                    </span>
                                    <Input
                                      placeholder="0"
                                      value={pricing.perMinuteRate || ""}
                                      onChange={(e) =>
                                        updateService(
                                          svc.key,
                                          "perMinuteRate",
                                          e.target.value,
                                        )
                                      }
                                      className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                    />
                                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                      / min
                                    </span>
                                  </div>
                                </div>

                                {/* Per Reel Rate Card */}
                                <div className="rounded-xl border border-zinc-200 p-5">
                                  <div className="flex items-start gap-3 mb-6">
                                    <div className="h-9 w-9 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                                      <Film className="h-4.5 w-4.5 text-amber-500" />
                                    </div>
                                    <div>
                                      <p className="text-[14px] font-semibold text-zinc-900">
                                        Per Reel
                                      </p>
                                      <p className="text-[13px] text-zinc-500">
                                        Rate per reel (~20 min)
                                      </p>
                                    </div>
                                  </div>
                                  <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                      ₹
                                    </span>
                                    <Input
                                      placeholder="0"
                                      value={pricing.perReelRate || ""}
                                      onChange={(e) =>
                                        updateService(
                                          svc.key,
                                          "perReelRate",
                                          e.target.value,
                                        )
                                      }
                                      className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                    />
                                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                      / reel
                                    </span>
                                  </div>
                                </div>
                              </>
                            ) : (
                              <>
                                {/* Hourly Rate Card */}
                                <div className="rounded-xl border border-zinc-200 p-5">
                                  <div className="flex items-start gap-3 mb-6">
                                    <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                      <Clock className="h-4.5 w-4.5 text-[#007FFF]" />
                                    </div>
                                    <div>
                                      <p className="text-[14px] font-semibold text-zinc-900">
                                        Hourly Rate
                                      </p>
                                      <p className="text-[13px] text-zinc-500">
                                        Per hour charge
                                      </p>
                                    </div>
                                  </div>
                                  <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                      ₹
                                    </span>
                                    <Input
                                      placeholder="0"
                                      value={pricing.hourlyRate}
                                      onChange={(e) =>
                                        updateService(
                                          svc.key,
                                          "hourlyRate",
                                          e.target.value,
                                        )
                                      }
                                      className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                    />
                                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                      / hr
                                    </span>
                                  </div>
                                </div>

                                {/* Daily Rate Card */}
                                <div className="rounded-xl border border-zinc-200 p-5">
                                  <div className="flex items-start gap-3 mb-5">
                                    <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                                      <Clock className="h-4.5 w-4.5 text-emerald-500" />
                                    </div>
                                    <div>
                                      <p className="text-[14px] text-zinc-900">
                                        <span className="font-semibold">
                                          Daily Rate
                                        </span>
                                        <span className="text-zinc-400 ml-1.5">
                                          ({pricing.dayShiftDuration || "8"} Hrs
                                          Shift)
                                        </span>
                                      </p>
                                      <p className="text-[13px] text-zinc-400">
                                        Per day charge
                                      </p>
                                    </div>
                                  </div>
                                  <div className="relative mb-4">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-zinc-500">
                                      ₹
                                    </span>
                                    <Input
                                      placeholder="0"
                                      value={pricing.dayShiftRate}
                                      onChange={(e) =>
                                        updateService(
                                          svc.key,
                                          "dayShiftRate",
                                          e.target.value,
                                        )
                                      }
                                      className="h-11 text-[15px] pl-8 pr-12 rounded-lg border-zinc-200 focus-visible:ring-[#007FFF]"
                                    />
                                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-zinc-400">
                                      / day
                                    </span>
                                  </div>
                                  {/* Shift Duration Pills */}
                                  <div>
                                    <p className="text-[12px] text-zinc-400 mb-2.5">
                                      Shift Duration (Hours)
                                    </p>
                                    {/* Preset row */}
                                    <div className="flex items-center gap-2.5 mb-2.5">
                                      {["8", "12", "24"].map((h) => {
                                        const currentDur =
                                          pricing.dayShiftDuration || "8";
                                        const isPreset = [
                                          "8",
                                          "12",
                                          "24",
                                        ].includes(currentDur);
                                        const isSelected =
                                          isPreset && currentDur === h;
                                        return (
                                          <button
                                            key={h}
                                            type="button"
                                            onClick={() =>
                                              updateService(
                                                svc.key,
                                                "dayShiftDuration",
                                                h,
                                              )
                                            }
                                            className={cn(
                                              "h-8 min-w-[60px] px-3 rounded-[8px] text-[13px] border transition-all duration-150",
                                              isSelected
                                                ? "border-[#007FFF] text-[#007FFF] bg-blue-50/50"
                                                : "border-zinc-200 text-zinc-500 bg-white hover:border-zinc-300 hover:text-zinc-700",
                                            )}
                                          >
                                            {h}hrs
                                          </button>
                                        );
                                      })}
                                    </div>
                                    {/* Custom row */}
                                    {(() => {
                                      const currentDur =
                                        pricing.dayShiftDuration || "8";
                                      const isCustomActive = ![
                                        "8",
                                        "12",
                                        "24",
                                      ].includes(currentDur);
                                      if (isCustomActive) {
                                        return (
                                          <div className="flex items-center gap-2">
                                            <div className="relative flex items-center">
                                              <Input
                                                type="number"
                                                min="1"
                                                max="48"
                                                value={currentDur}
                                                onChange={(e) =>
                                                  updateService(
                                                    svc.key,
                                                    "dayShiftDuration",
                                                    e.target.value,
                                                  )
                                                }
                                                className="h-10 w-[84px] text-[13px] text-center rounded-[8px] border-[#007FFF] text-[#007FFF] bg-blue-50/50 focus-visible:ring-[#007FFF] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                placeholder="hrs"
                                                autoFocus
                                              />
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateService(
                                                  svc.key,
                                                  "dayShiftDuration",
                                                  "8",
                                                )
                                              }
                                              className="h-6 w-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
                                            >
                                              <X className="h-3.5 w-3.5" />
                                            </button>
                                          </div>
                                        );
                                      }
                                      return (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateService(
                                              svc.key,
                                              "dayShiftDuration",
                                              "",
                                            )
                                          }
                                          className="h-10 px-4 rounded-[8px] text-[13px] border border-dashed border-zinc-300 text-zinc-400 bg-white hover:border-[#007FFF] hover:text-[#007FFF] transition-all duration-150 flex items-center gap-1.5 justify-center"
                                        >
                                          <Plus className="h-3.5 w-3.5" />
                                          Custom
                                        </button>
                                      );
                                    })()}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Volume/Duration Discounts */}
                          <div className="rounded-xl border border-zinc-200 p-5 mt-4">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                                  <Percent className="h-4.5 w-4.5 text-emerald-500" />
                                </div>
                                <div>
                                  <p className="text-[14px] font-semibold text-zinc-900">
                                    {pricing.rateType === "minute_reel"
                                      ? "Duration Discounts"
                                      : "Volume Discounts"}
                                  </p>
                                  <p className="text-[13px] text-zinc-500">
                                    {pricing.rateType === "minute_reel"
                                      ? "Discounts for bulk reels"
                                      : "Encourage multi-day bookings"}
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                className="h-9 text-[13px] gap-1.5 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 font-medium"
                                onClick={() => addDiscountTier(svc.key)}
                              >
                                <Plus className="h-4 w-4" /> Add Tier
                              </Button>
                            </div>

                            {pricing.volumeDiscountTiers.length === 0 ? (
                              <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
                                <Percent className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
                                <p className="text-[13px] text-zinc-400 font-medium">
                                  No discount tiers yet
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {pricing.volumeDiscountTiers.map((tier) => (
                                  <div
                                    key={tier.id}
                                    className="flex items-center gap-3 rounded-lg bg-zinc-50 border border-zinc-100 px-4 py-3"
                                  >
                                    <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                                      {pricing.rateType === "minute_reel"
                                        ? "On"
                                        : "Buy"}
                                    </span>
                                    <Input
                                      value={tier.days}
                                      onChange={(e) =>
                                        updateDiscountTier(
                                          svc.key,
                                          tier.id,
                                          "days",
                                          e.target.value,
                                        )
                                      }
                                      placeholder="0"
                                      className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                                    />
                                    <span className="text-[13px] text-zinc-500 shrink-0">
                                      {pricing.rateType === "minute_reel"
                                        ? "+ Reels"
                                        : "days"}
                                    </span>
                                    <ChevronRight className="h-4 w-4 text-zinc-300 shrink-0 mx-2" />
                                    <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                                      Get
                                    </span>
                                    <Input
                                      value={tier.percentOff}
                                      onChange={(e) =>
                                        updateDiscountTier(
                                          svc.key,
                                          tier.id,
                                          "percentOff",
                                          e.target.value,
                                        )
                                      }
                                      placeholder="0"
                                      className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                                    />
                                    <span className="text-[13px] text-zinc-500 shrink-0">
                                      % Off
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeDiscountTier(svc.key, tier.id)
                                      }
                                      className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Full Movie Package */}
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
                                  Flat rate for full-length feature film
                                  recording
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
                                        updateService(
                                          svc.key,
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
                                      value={pricing.fullPackageDiscount || ""}
                                      onChange={(e) =>
                                        updateService(
                                          svc.key,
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
                            {pricing.fullPackagePrice &&
                              pricing.fullPackageDiscount &&
                              Number(pricing.fullPackageDiscount) > 0 && (
                                <div className="mt-3 px-1">
                                  <p className="text-[12px] text-zinc-400 flex items-center gap-1.5">
                                    <Info className="h-3.5 w-3.5" />
                                    This {pricing.fullPackageDiscount}% discount
                                    will apply to all{" "}
                                    <strong>Deliverables & Add-ons</strong> when
                                    this package is selected.
                                  </p>
                                </div>
                              )}
                          </div>

                          {/* Deliverables & Add-ons */}
                          <div className="rounded-xl border border-zinc-200 p-5 mt-4">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-sky-50 flex items-center justify-center shrink-0">
                                  <FileText className="h-4.5 w-4.5 text-sky-500" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="text-[14px] font-semibold text-zinc-900">
                                      Deliverables & Add-ons
                                    </p>
                                    {pricing.fullPackageDiscount &&
                                    Number(pricing.fullPackageDiscount) > 0 ? (
                                      <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                        {pricing.fullPackageDiscount}% BUNDLE
                                        SAVE
                                      </span>
                                    ) : pricing.fullPackagePrice &&
                                      Number(pricing.fullPackagePrice) > 0 ? (
                                      <span className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-1 text-[10px] font-medium text-zinc-500 border border-zinc-200">
                                        NO BUNDLE DISCOUNT
                                      </span>
                                    ) : null}
                                  </div>
                                  <p className="text-[13px] text-zinc-500">
                                    Configure extra services and file types
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                className="h-9 text-[13px] gap-1.5 font-medium hover:bg-zinc-50"
                                onClick={() => addDeliverable(svc.key)}
                              >
                                <Plus className="h-4 w-4" /> Add Item
                              </Button>
                            </div>

                            {pricing.fullPackageDiscount &&
                            Number(pricing.fullPackageDiscount) > 0 ? (
                              <div className="mb-4 rounded-lg bg-emerald-50/50 border border-emerald-100 px-3 py-2.5 flex items-start gap-2.5">
                                <div className="mt-0.5 h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                                  <Percent className="h-2.5 w-2.5" />
                                </div>
                                <div>
                                  <p className="text-[12px] font-medium text-emerald-800">
                                    Bundle Discount Active
                                  </p>
                                  <p className="text-[11px] text-emerald-600 mt-0.5 leading-relaxed">
                                    A {pricing.fullPackageDiscount}% discount
                                    from the Full Movie Package is automatically
                                    applied to all add-on prices below.
                                  </p>
                                </div>
                              </div>
                            ) : pricing.fullPackagePrice &&
                              Number(pricing.fullPackagePrice) > 0 ? (
                              <div className="mb-4 rounded-lg bg-blue-50/50 border border-blue-100 px-3 py-2.5 flex items-start gap-2.5">
                                <div className="mt-0.5 h-4 w-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                                  <Info className="h-2.5 w-2.5" />
                                </div>
                                <div>
                                  <p className="text-[12px] font-medium text-blue-800">
                                    No Bundle Discount Applied
                                  </p>
                                  <p className="text-[11px] text-blue-600 mt-0.5 leading-relaxed">
                                    Set a <strong>Bundle Discount %</strong> in
                                    the Full Movie Package section above to
                                    automatically apply savings to these items.
                                  </p>
                                </div>
                              </div>
                            ) : null}

                            {pricing.deliverables.length === 0 ? (
                              <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
                                <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
                                <p className="text-[13px] text-zinc-400 font-medium">
                                  No deliverables added yet
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {pricing.deliverables.map((del) => (
                                  <div
                                    key={del.id}
                                    className="rounded-xl border border-zinc-200 bg-white p-4"
                                  >
                                    {del.isEditing ? (
                                      <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                          <div className="flex-1">
                                            <Label className="text-[11px] font-medium text-zinc-500 mb-1.5 block">
                                              Item Name
                                            </Label>
                                            <Input
                                              value={del.heading}
                                              onChange={(e) =>
                                                updateDeliverable(
                                                  svc.key,
                                                  del.id,
                                                  "heading",
                                                  e.target.value,
                                                )
                                              }
                                              placeholder="e.g. Raw Files"
                                              className="h-10 text-[14px] focus-visible:ring-[#007FFF]"
                                            />
                                          </div>
                                          <div className="w-[140px]">
                                            <Label className="text-[11px] font-medium text-zinc-500 mb-1.5 block">
                                              Price (₹)
                                            </Label>
                                            <Input
                                              value={del.price}
                                              onChange={(e) =>
                                                updateDeliverable(
                                                  svc.key,
                                                  del.id,
                                                  "price",
                                                  e.target.value,
                                                )
                                              }
                                              placeholder="0"
                                              className="h-10 text-[14px] focus-visible:ring-[#007FFF]"
                                            />
                                          </div>
                                        </div>
                                        <div>
                                          <Label className="text-[11px] font-medium text-zinc-500 mb-1.5 block">
                                            Description
                                          </Label>
                                          <Input
                                            value={del.description}
                                            onChange={(e) =>
                                              updateDeliverable(
                                                svc.key,
                                                del.id,
                                                "description",
                                                e.target.value,
                                              )
                                            }
                                            placeholder="Brief details about this add-on..."
                                            className="h-10 text-[14px] focus-visible:ring-[#007FFF]"
                                          />
                                        </div>
                                        <div className="flex items-center justify-end gap-2 pt-1">
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 text-[12px] text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() =>
                                              deleteDeliverable(svc.key, del.id)
                                            }
                                          >
                                            <Trash2 className="h-3.5 w-3.5 mr-1.5" />{" "}
                                            Delete
                                          </Button>
                                          <Button
                                            type="button"
                                            size="sm"
                                            className="h-8 text-[12px] bg-[#007FFF] hover:bg-[#0066CC] px-4"
                                            onClick={() =>
                                              updateDeliverable(
                                                svc.key,
                                                del.id,
                                                "isEditing",
                                                false,
                                              )
                                            }
                                          >
                                            <Check className="h-3.5 w-3.5 mr-1.5" />{" "}
                                            Done
                                          </Button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                          <p className="text-[14px] font-semibold text-zinc-900 mb-1">
                                            {del.heading || "Untitled Item"}
                                          </p>
                                          <p className="text-[13px] text-zinc-500">
                                            {del.description ||
                                              "No description provided."}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                          {pricing.fullPackageDiscount &&
                                          Number(pricing.fullPackageDiscount) >
                                            0 ? (
                                            <div className="flex flex-col items-end gap-0.5">
                                              <div className="flex items-center gap-1.5">
                                                <span className="text-[12px] text-zinc-400 line-through">
                                                  ₹{del.price || "0"}
                                                </span>
                                                <ArrowRight className="h-3 w-3 text-zinc-300" />
                                                <span className="text-[13px] font-bold text-zinc-900">
                                                  ₹
                                                  {Math.round(
                                                    Number(del.price || 0) *
                                                      (1 -
                                                        Number(
                                                          pricing.fullPackageDiscount ||
                                                            0,
                                                        ) /
                                                          100),
                                                  ).toLocaleString()}
                                                </span>
                                              </div>
                                              <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">
                                                Save ₹
                                                {Math.round(
                                                  Number(del.price || 0) *
                                                    (Number(
                                                      pricing.fullPackageDiscount ||
                                                        0,
                                                    ) /
                                                      100),
                                                ).toLocaleString()}
                                              </span>
                                            </div>
                                          ) : (
                                            <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                                              ₹{del.price || "0"}
                                            </span>
                                          )}
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-zinc-400 hover:bg-zinc-100 rounded-lg"
                                            onClick={() =>
                                              updateDeliverable(
                                                svc.key,
                                                del.id,
                                                "isEditing",
                                                true,
                                              )
                                            }
                                          >
                                            <Pencil className="h-4 w-4" />
                                          </Button>
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-zinc-400 hover:bg-red-50 hover:text-red-500 rounded-lg"
                                            onClick={() =>
                                              deleteDeliverable(svc.key, del.id)
                                            }
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
