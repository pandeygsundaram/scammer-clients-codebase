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
import { Monitor, Palette, Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { PerReelRateCard } from "./mixAndMastering/PerReelRateCard";
import { cn } from "@/lib/utils";
import { VolumeDiscounts } from "./mixAndMastering/VolumeDiscounts";
import { FullMoviePackageMix } from "./mixAndMastering/FullMoviePackageMix";
import { Button } from "@/components/ui/button";
import { DeliverablesAndAddOnsMix } from "./mixAndMastering/DeliverablesAndAddOnsMix";
import { FullMoviePackage } from "./FullMoviePackage";
import { VolumeDuration } from "./VolumeDuration";
import { RateInputs } from "./RateInputs";
import { DeliverablesAndAddOnsTop } from "./DeliverablesAndAddOnsTop";

interface ServicesAndPaymentProps {
  studioType: StudioType;
  currentTab: string;
  services: Record<string, ServicePricing>;
  expandedService: string | null;
  setExpandedService: (service: string | null) => void;
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
  serviceFields: any;
  subType: string[];
}

export const ServicesAndPayment = ({
  studioType,
  currentTab,
  services,
  expandedService,
  setExpandedService,
  setServices,
  serviceFields,
  subType,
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

  console.log(services, expandedService, "ser");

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
                              <DeliverablesAndAddOnsTop
                                updateDeliverable={updateDeliverable}
                                pricing={pricing}
                                svc={svc}
                                deleteDeliverable={deleteDeliverable}
                                addDeliverable={addDeliverable}
                              />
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
