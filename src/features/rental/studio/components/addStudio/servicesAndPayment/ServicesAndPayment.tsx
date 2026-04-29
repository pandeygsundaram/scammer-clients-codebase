import { Badge } from "@/components/ui/badge";
import { genId, serviceConfig } from "../../../config/addStudio";
import {
  DeliverableItem,
  FullSuiteConfig,
  MixFormatPricing,
  ServicePricing,
  StudioType,
} from "../../../types/addStudio";
import { Dispatch, SetStateAction } from "react";
import { ActiveServicesSummary } from "./ActiveServicesSummary";
import { ServiceCollapsed } from "./ServiceCollapsed";
import { DisabledStatePlaceholder } from "./DisabledStatePlaceholder";
import { FullSuitHeader } from "./fullSuite/FullSuitHeader";
import { DubbingSuite } from "./fullSuite/DubbingSuite";
import { SongRecording } from "./fullSuite/SongRecording";
import { SoundDesign } from "./fullSuite/SoundDesign";
import { MixingAndMastering } from "./fullSuite/MixingAndMastering";
import { DeliverablesAndAddOns } from "./DeliverablesAndAddOns";
import { TotalBundleValue } from "./fullSuite/TotalBundleValue";
import { DailyRateCard } from "./mixAndMastering/DailyRateCard";
import { HourlyRateCard } from "./mixAndMastering/HourlyRateCard";
import { PerMinuteRate } from "./mixAndMastering/PerMinuteRate";
import {
  ArrowRight,
  Check,
  FileText,
  Info,
  Monitor,
  Palette,
  Pencil,
  Percent,
  Plus,
  Trash2,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { PerReelRateCard } from "./mixAndMastering/PerReelRateCard";
import { cn } from "@/lib/utils";
import { VolumeDiscounts } from "./mixAndMastering/VolumeDiscounts";
import { FullMoviePackageMix } from "./mixAndMastering/FullMoviePackageMix";
import { Button } from "@/components/ui/button";
import { DeliverablesAndAddOnsMix } from "./mixAndMastering/DeliverablesAndAddOnsMix";
import { Label } from "@/components/ui/label";
import { FullMoviePackage } from "./FullMoviePackage";
import { VolumeDuration } from "./VolumeDuration";
import { RateInputs } from "./RateInputs";

interface ServicesAndPaymentProps {
  studioType: StudioType;
  currentTab: string;
  services: Record<string, ServicePricing>;
  expandedService: string | null;
  setExpandedService: (service: string | null) => void;
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
}

export const ServicesAndPayment = ({
  studioType,
  currentTab,
  services,
  expandedService,
  setExpandedService,
  setServices,
}: ServicesAndPaymentProps) => {
  const updateService = (
    key: string,
    field: keyof ServicePricing,
    value: any,
  ) => {
    setServices((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const updateFullSuiteConfig = (
    serviceKey: string,
    section: keyof FullSuiteConfig,
    field: string,
    value: any,
  ) => {
    setServices((prev) => {
      const currentConfig = prev[serviceKey].fullSuiteConfig;
      if (!currentConfig) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...currentConfig,
            [section]: {
              ...currentConfig[section],
              [field]: value,
            },
          },
        },
      };
    });
  };

  const updateDeliverable = (
    serviceKey: string,
    id: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: prev[serviceKey].deliverables.map((d) =>
          d.id === id ? { ...d, [field]: value } : d,
        ),
      },
    }));
  };

  const addDeliverable = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: [
          ...prev[serviceKey].deliverables,
          {
            id: genId(),
            heading: "",
            description: "",
            price: "",
            isEditing: true,
          },
        ],
      },
    }));
  };

  const deleteDeliverable = (serviceKey: string, id: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: prev[serviceKey].deliverables.filter((d) => d.id !== id),
      },
    }));
  };

  const updateMixFormat = (
    serviceKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: any,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId ? { ...f, [field]: value } : f,
        ),
      },
    }));
  };

  const deleteMixFormat = (serviceKey: string, formatId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.filter(
          (f) => f.id !== formatId,
        ),
      },
    }));
  };

  const addMixFormat = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: [
          ...(prev[serviceKey].mixFormats || []),
          {
            id: genId(),
            label: "New Format",
            isCustom: true,
            enabled: true,
            hourlyRate: "",
            dayShiftRate: "",
            dayShiftDuration: "8",
            perMinuteRate: "",
            perReelRate: "",
            fullPackagePrice: "",
            fullPackageMaxDuration: "",
            fullPackageDiscount: "",
            volumeDiscountTiers: [],
            deliverables: [],
          },
        ],
      },
    }));
  };

  return (
    <>
      {/* ─── Tab: Payment & Services ─── */}
      {currentTab === "pricing" && (
        <section id="section-pricing">
          <div className="space-y-3">
            <ActiveServicesSummary
              studioType={studioType}
              services={services}
            />

            {serviceConfig[studioType].map((svc) => {
              const pricing = services[svc.key];
              if (!pricing) return null;
              const isExpanded = expandedService === svc.key;

              return (
                <div
                  key={svc.key}
                  className="rounded-xl border border-zinc-200 overflow-hidden bg-white transition-all hover:border-zinc-300"
                >
                  <ServiceCollapsed
                    isExpanded={isExpanded}
                    pricing={pricing}
                    svc={svc}
                    updateService={updateService}
                    setExpandedService={setExpandedService}
                  />

                  {/* Service Body */}
                  {isExpanded && (
                    <div className="bg-white">
                      {!pricing.enabled ? (
                        // Disabled State Placeholder
                        <DisabledStatePlaceholder />
                      ) : (
                        // Enabled State Content
                        <div className="p-5 border-t border-zinc-100 animate-in fade-in slide-in-from-top-2 duration-200">
                          {/* Full Suite Configuration */}
                          {pricing.fullSuiteConfig ? (
                            <div className="space-y-6">
                              <FullSuitHeader />
                              <div className="grid grid-cols-1 gap-6">
                                {/* ─── AUDIO SUITE COMPONENTS ─── */}

                                {/* Dubbing Suite */}
                                {pricing.fullSuiteConfig.dubbing && (
                                  <DubbingSuite
                                    pricing={pricing}
                                    updateFullSuiteConfig={
                                      updateFullSuiteConfig
                                    }
                                    svc={svc}
                                  />
                                )}

                                {/* Song Recording */}
                                {pricing.fullSuiteConfig.songRecording && (
                                  <SongRecording
                                    pricing={pricing}
                                    updateFullSuiteConfig={
                                      updateFullSuiteConfig
                                    }
                                    svc={svc}
                                  />
                                )}

                                {/* Sound Design */}
                                {pricing.fullSuiteConfig.soundDesign && (
                                  <SoundDesign
                                    pricing={pricing}
                                    updateFullSuiteConfig={
                                      updateFullSuiteConfig
                                    }
                                    svc={svc}
                                  />
                                )}

                                {/* Mix & Mastering */}
                                {pricing.fullSuiteConfig.mixMaster && (
                                  <MixingAndMastering
                                    pricing={pricing}
                                    updateFullSuiteConfig={
                                      updateFullSuiteConfig
                                    }
                                    svc={svc}
                                    setServices={setServices}
                                  />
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
                                          {pricing.fullSuiteConfig
                                            .offlineEditing.totalHours &&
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
                                                      .offlineEditing
                                                      .totalHours,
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

                              <DeliverablesAndAddOns
                                pricing={pricing}
                                updateDeliverable={updateDeliverable}
                                addDeliverable={addDeliverable}
                                deleteDeliverable={deleteDeliverable}
                                svc={svc}
                              />

                              <TotalBundleValue pricing={pricing} />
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
                                        <Button
                                          type="button"
                                          onClick={() =>
                                            deleteMixFormat(svc.key, format.id)
                                          }
                                          className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                      )}
                                    </div>
                                  </div>

                                  {format.enabled && (
                                    <div className="p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                                      {/* Hourly & Day Shift */}
                                      <div className="grid grid-cols-2 gap-4">
                                        {/* Hourly Rate */}
                                        <HourlyRateCard
                                          format={format}
                                          updateMixFormat={updateMixFormat}
                                          svc={svc}
                                        />

                                        {/* Day Shift */}

                                        <DailyRateCard
                                          format={format}
                                          updateMixFormat={updateMixFormat}
                                          svc={svc}
                                        />

                                        {/* Per Minute Rate */}
                                        <PerMinuteRate
                                          format={format}
                                          updateMixFormat={updateMixFormat}
                                          svc={svc}
                                        />
                                        {/* Per Reel Rate */}
                                        <PerReelRateCard
                                          format={format}
                                          updateMixFormat={updateMixFormat}
                                          svc={svc}
                                        />
                                      </div>

                                      {/* Volume Discounts */}
                                      <VolumeDiscounts
                                        format={format}
                                        svc={svc}
                                        setServices={setServices}
                                      />

                                      {/* Full Movie Package */}
                                      <FullMoviePackageMix
                                        format={format}
                                        updateMixFormat={updateMixFormat}
                                        svc={svc}
                                      />

                                      {/* Deliverables & Add-ons */}
                                      <DeliverablesAndAddOnsMix
                                        format={format}
                                        svc={svc}
                                        setServices={setServices}
                                      />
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
                                <Plus className="h-4 w-4 mr-2" /> Add Mixing
                                Format
                              </Button>
                            </div>
                          ) : (
                            /* Standard or Minute/Reel Pricing (Existing Code) */
                            <>
                              {/* Top Row: Rate Inputs */}
                              <RateInputs
                                updateService={updateService}
                                pricing={pricing}
                                svc={svc}
                              />

                              {/* Volume/Duration Discounts */}
                              <VolumeDuration
                                pricing={pricing}
                                svc={svc}
                                setServices={setServices}
                              />

                              {/* Full Movie Package */}
                              <FullMoviePackage
                                pricing={pricing}
                                updateService={updateService}
                                svc={svc}
                              />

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
                                        Number(pricing.fullPackageDiscount) >
                                          0 ? (
                                          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                            {pricing.fullPackageDiscount}%
                                            BUNDLE SAVE
                                          </span>
                                        ) : pricing.fullPackagePrice &&
                                          Number(pricing.fullPackagePrice) >
                                            0 ? (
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
                                        A {pricing.fullPackageDiscount}%
                                        discount from the Full Movie Package is
                                        automatically applied to all add-on
                                        prices below.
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
                                        Set a <strong>Bundle Discount %</strong>{" "}
                                        in the Full Movie Package section above
                                        to automatically apply savings to these
                                        items.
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
                                                  deleteDeliverable(
                                                    svc.key,
                                                    del.id,
                                                  )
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
                                              Number(
                                                pricing.fullPackageDiscount,
                                              ) > 0 ? (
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
                                                  deleteDeliverable(
                                                    svc.key,
                                                    del.id,
                                                  )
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
      )}
    </>
  );
};
