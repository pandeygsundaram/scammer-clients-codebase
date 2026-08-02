import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Calculator,
  CalendarDays,
  Camera,
  Check,
  Film,
  Info,
  Layers,
  MapPin,
  MessageCircle,
  Mic,
  Monitor,
  Plus,
  Shield,
  Speaker,
  Star,
  Tv,
  Volume2,
  Zap,
} from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { RateOptionsTiles } from "./RateOptionsTiles";
import { DeliverablesMasteringList } from "./DeliverablesMasteringList";
import { DateRange } from "react-day-picker";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ProducerAndProjectInfo } from "./ProduceAndProjectInfo";
import { DynamicServicesRequired } from "./DynamicServicesRequired";
import { StudioRateReference } from "./StudioRateReference";
import { Deliverables } from "./Deliverables";
import { ScheduleAndBudget } from "./ScheduleAndBudget";
import { Input } from "@/components/ui/input";
import {
  useAssetDetails,
  useBudgetDetails,
} from "../api/queries";
import { useBudgetStore } from "@/store/useBudgetStore";
import toast from "react-hot-toast";
import type { RentalItemPayload } from "../utils/rentalBookingPayload";
import { ImageWithFallback } from "./ImageWithFallback";
import {
  findServiceRate,
  getStudioDisplayServiceRates,
  resolveDefaultBillingMode,
  resolveServiceRateCode,
} from "@/lib/rental/serviceRates";
import {
  findMixVariantEntry,
  parseMixBillingMode,
  resolveServiceDeliverables,
} from "@/lib/rental/mixMastering";
import { resolveBundleDiscountPercent } from "@/features/rental/studio/utils/deliverablePricing";
import { resolveCameraTypeBadge } from "../utils";

interface SimplifiedBookingBudgetProps {
  serviceType: string;
  isAudio: boolean;
  isVFX: boolean;
  setServiceType: Dispatch<SetStateAction<string>>;
  details: any;
  bundleItems: {
    dubbing: boolean;
    sfx: boolean;
    mixing: boolean;
    songs: boolean;
    editing: boolean;
    di: boolean;
    cgi: boolean;
    comp: boolean;
    advanced: boolean;
  };
  isDI: boolean;
  setBundleItems: React.Dispatch<
    React.SetStateAction<{
      dubbing: boolean;
      sfx: boolean;
      mixing: boolean;
      songs: boolean;
      editing: boolean;
      di: boolean;
      cgi: boolean;
      comp: boolean;
      advanced: boolean;
    }>
  >;
  fullSuiteMixType: string;
  setFullSuiteMixType: React.Dispatch<React.SetStateAction<string>>;
  billingMode: string;
  setBillingMode: React.Dispatch<React.SetStateAction<string>>;
  quantity: number;
  setQuantity: React.Dispatch<React.SetStateAction<number>>;
  isMultiDay: boolean;
  setIsMultiDay: React.Dispatch<React.SetStateAction<boolean>>;
  dateRange: DateRange | undefined;
  setDateRange: React.Dispatch<React.SetStateAction<DateRange | undefined>>;
  selectedDays: number[];
  setSelectedDays: React.Dispatch<React.SetStateAction<number[]>>;
  timeSlot: { start: string; end: string };
  setTimeSlot: React.Dispatch<SetStateAction<{ start: string; end: string }>>;
  isPost: boolean;
  addOnlineConform: string[];
  setAddOnlineConform: React.Dispatch<React.SetStateAction<string[]>>;
  financials: {
    operatorCost: number;
    baseCost: number;
    labCost: number;
    additionalCost: number;
    platformFee: number;
    subTotal: number;
    gst: number;
    gstPercent?: number;
    grossTotal: number;
    tds: number;
    netPayable: number;
    advanceAmount: number;
    applyDiscount: boolean;
    isFullSuite: boolean;
    discountAmount: number;
    taxRate?: number;
  };
  applyTDS: boolean;
  setApplyTDS: React.Dispatch<React.SetStateAction<boolean>>;
  product: any;
  setIsBookingOpen: React.Dispatch<React.SetStateAction<boolean>>;
  rentalConfig: RentalItemPayload;
  outputFormats: string[];
  setOutputFormats: React.Dispatch<React.SetStateAction<string[]>>;
  operatorShift?: string[];
  setOperatorShift?: Dispatch<SetStateAction<string[]>>;
}

import { GeneratorProducerBookingWidget } from "./GeneratorProducerBookingWidget";

export const SimplifiedBookingBudget = ({
  serviceType,
  isAudio,
  isPost,
  isVFX,
  setServiceType,
  details,
  bundleItems,
  setBundleItems,
  fullSuiteMixType,
  setFullSuiteMixType,
  billingMode,
  setBillingMode,
  quantity,
  setQuantity,
  isMultiDay,
  setIsMultiDay,
  dateRange,
  setDateRange,
  selectedDays,
  setSelectedDays,
  timeSlot,
  setTimeSlot,
  isDI,
  addOnlineConform,
  setAddOnlineConform,
  financials,
  outputFormats,
  setOutputFormats,
  applyTDS,
  setApplyTDS,
  product,
  setIsBookingOpen,
  rentalConfig,
  operatorShift,
  setOperatorShift,
}: SimplifiedBookingBudgetProps) => {
  const { data: budgetData, isLoading } = useBudgetDetails();
  const { data: productDetails } = useAssetDetails(product?.id);
  const assetsDetails = productDetails?.details?.assets_details;
  const displayServiceRates = useMemo(
    () => getStudioDisplayServiceRates(assetsDetails),
    [assetsDetails],
  );
  const cameraTypeBadge = useMemo(
    () =>
      resolveCameraTypeBadge({
        rentalItem: assetsDetails?.rental_item,
        product,
      }),
    [assetsDetails?.rental_item, product],
  );
  const addRentalToBudget = useBudgetStore((s) => s.addRentalToBudget);
  const [isBudgetPopoverOpen, setIsBudgetPopoverOpen] = useState(false);
  const [isBudgetSuccessOpen, setIsBudgetSuccessOpen] = useState(false);
  const [selectedBudgetList, setSelectedBudgetList] = useState(
    budgetData?.data?.[0],
  );

  const { shootingDays, fetchShootingDays, callSheets, fetchCallSheets } = useBudgetStore();

  useEffect(() => {
    if (callSheets.length === 0) {
      fetchCallSheets();
    }
  }, [callSheets.length, fetchCallSheets]);

  useEffect(() => {
    if (selectedBudgetList?.id) {
      fetchShootingDays(selectedBudgetList.id);
    }
  }, [selectedBudgetList?.id, fetchShootingDays]);

  const selectedBudgetCallsheetIds = useMemo(() => {
    if (!selectedBudgetList?.id) return [];
    const days = shootingDays.filter((d) => d.listId === selectedBudgetList.id);
    const ids = new Set<string>();
    days.forEach((d) => {
      d.callSheetIds.forEach((id) => ids.add(id));
    });
    return Array.from(ids);
  }, [shootingDays, selectedBudgetList?.id]);

  const isGenerator =
    details?.category?.toLowerCase().includes("kva") ||
    details?.category?.toLowerCase().includes("generator") ||
    assetsDetails?.equipment_specification?.some(
      (s: any) =>
        s.code?.includes("generator") ||
        s.name?.toLowerCase().includes("generator")
    ) || false;

  if (isGenerator) {
    return (
      <GeneratorProducerBookingWidget
        details={details}
        assetsDetails={assetsDetails}
        product={product}
        setIsBookingOpen={setIsBookingOpen}
        financials={financials}
        addOnlineConform={addOnlineConform}
        setAddOnlineConform={setAddOnlineConform}
        operatorShift={operatorShift}
        setOperatorShift={setOperatorShift}
      />
    );
  }

  return (
    <div className="w-full lg:row-span-3 lg:col-start-2 lg:row-start-1">
      <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm sticky top-[81px]">
        <div className="mb-6 pb-4 border-b border-zinc-200">
          <div className="flex justify-between items-center mb-2 gap-3">
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight text-[20px]">
              Commercial Quote
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              {productDetails?.details?.code ? (
                <span className="text-sm font-medium text-zinc-500 font-mono uppercase">
                  {productDetails.details.code}
                </span>
              ) : null}
              {cameraTypeBadge ? (
                <span className="inline-flex items-center justify-center gap-1.5 px-[10px] py-1 rounded-[8px] bg-[#4880FF] border border-[#4880FF] text-white text-[10px] font-bold uppercase tracking-wider">
                  {cameraTypeBadge.kind === "cinema" ? (
                    <Film className="h-3.5 w-3.5" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  {cameraTypeBadge.label}
                </span>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-2 text-zinc-500">
            <Calculator className="h-4 w-4 text-zinc-400" />
            <span className="text-sm font-medium text-zinc-500">
              Customize your {isAudio || isPost || isVFX ? "service" : "rental"}{" "}
              configuration
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {/* A. Service Selector (Upfront) */}
          {displayServiceRates.length > 0 && displayServiceRates[0].service?.code !== "equipment_rental" && (
            <div className="space-y-2">
              <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                Select Service
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {displayServiceRates.map((sr: any) => {
                  const id = resolveServiceRateCode(sr);
                  const label =
                    sr.service?.name ||
                    sr.rates?.[0]?.rate_type?.service_name ||
                    id;

                  let IconComponent = Info;
                  if (id === "voice_dialogue" || id === "dubbing") IconComponent = Mic;
                  else if (id === "sound_design" || id === "sfx") IconComponent = Volume2;
                  else if (id === "mix_mastering" || id === "mixing") IconComponent = Speaker;
                  else if (id === "full_suite") IconComponent = Layers;
                  else if (id === "editing") IconComponent = Monitor;
                  else if (id === "di" || id === "di_colourist") IconComponent = Tv;
                  else if (id === "full_suite_video") IconComponent = Layers;

                  if (!id) return null;

                  return (
                    <div
                      key={id}
                      onClick={() => setServiceType(id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 p-2 rounded-xl border-2 cursor-pointer transition-all hover:bg-zinc-50",
                        serviceType === id
                          ? "border-black bg-zinc-50 text-black"
                          : "border-transparent bg-zinc-100 text-zinc-500 hover:border-zinc-200",
                      )}
                    >
                      <IconComponent
                        className={cn(
                          "h-4 w-4",
                          serviceType === id ? "text-black" : "text-zinc-400",
                        )}
                      />
                      <span className="font-bold uppercase text-center leading-tight text-[10px]">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {displayServiceRates.length === 0 && (
            isAudio ? (
              <div className="space-y-2">
                <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                  Select Post-Prod Service
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "editing", label: "Offline", icon: Monitor },
                    { id: "di", label: "DI & Colour Grading", icon: Tv },
                    { id: "full_suite", label: "Full Suite", icon: Layers },
                  ].map((s) => (
                    <div
                      key={s.id}
                      onClick={() => setServiceType(s.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 p-2 rounded-xl border-2 cursor-pointer transition-all hover:bg-zinc-50",
                        serviceType === s.id
                          ? "border-black bg-zinc-50 text-black"
                          : "border-transparent bg-zinc-100 text-zinc-500 hover:border-zinc-200",
                      )}
                    >
                      <s.icon
                        className={cn(
                          "h-4 w-4",
                          serviceType === s.id ? "text-black" : "text-zinc-400",
                        )}
                      />
                      <span className="text-[9px] font-bold uppercase text-center leading-tight">
                        {s.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : !assetsDetails?.equipment_pricing?.length ? (
              // Simple Info for Non-Audio
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
                <span className="text-sm font-medium text-zinc-600">
                  Standard Shift Booking
                </span>
              </div>
            ) : null
          )}

          {/* B. Rate Options (Upfront Tiles) */}
          <RateOptionsTiles
            serviceType={serviceType}
            isAudio={isAudio}
            details={details}
            bundleItems={bundleItems}
            setBundleItems={setBundleItems}
            fullSuiteMixType={fullSuiteMixType}
            setFullSuiteMixType={setFullSuiteMixType}
            billingMode={billingMode}
            setBillingMode={setBillingMode}
            quantity={quantity}
            setQuantity={setQuantity}
            isMultiDay={isMultiDay}
            setIsMultiDay={setIsMultiDay}
            dateRange={dateRange}
            setDateRange={setDateRange}
            selectedDays={selectedDays}
            setSelectedDays={setSelectedDays}
            timeSlot={timeSlot}
            setTimeSlot={setTimeSlot}
            isPost={isPost}
            productDetails={productDetails}
            operatorShift={operatorShift}
            setOperatorShift={setOperatorShift}
          />

          {/* Dynamic Add-ons from API */}
          {assetsDetails?.add_on && assetsDetails.add_on.length > 0 && (
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center px-1">
                <Label className="text-[11px] font-black uppercase tracking-widest text-zinc-900">
                  Additional Services
                </Label>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {assetsDetails.add_on.map((addon: any) => {
                  const isSelected = Array.isArray(addOnlineConform) && addOnlineConform.includes(addon.id);
                  const price = parseFloat(addon.price || "0");
                  const hasDescription = Boolean(addon.description?.trim());
                  
                  const handleToggle = () => {
                    if (Array.isArray(addOnlineConform)) {
                      if (isSelected) {
                        setAddOnlineConform(addOnlineConform.filter((id: string) => id !== addon.id));
                      } else {
                        setAddOnlineConform([...addOnlineConform, addon.id]);
                      }
                    } else {
                      setAddOnlineConform([addon.id]);
                    }
                  };

                   return (
                    <TooltipProvider key={addon.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            onClick={handleToggle}
                            className={cn(
                              "group flex w-full cursor-pointer select-none items-center justify-between rounded-xl border-[1.5px] p-3.5 text-left transition-all duration-200",
                              isSelected
                                ? "border-zinc-600 bg-white shadow-sm"
                                : "border-zinc-100 bg-zinc-50 hover:border-zinc-200",
                            )}
                          >
                            <div
                              className={cn(
                                "flex min-w-0 flex-1 gap-3.5",
                                hasDescription ? "items-start" : "items-center",
                              )}
                            >
                              <div
                                className={cn(
                                  "box-border flex size-[18px] shrink-0 items-center justify-center rounded-[7px] border p-0 transition-all",
                                  hasDescription && "mt-0.5",
                                  isSelected
                                    ? "border-zinc-900 bg-zinc-900 text-white"
                                    : "border-zinc-300 bg-white group-hover:border-zinc-400",
                                )}
                              >
                                {isSelected && <Check className="size-2.5" strokeWidth={3} />}
                              </div>
                              <div
                                className={cn(
                                  "min-w-0 flex flex-col",
                                  hasDescription ? "gap-0.5" : "justify-center",
                                )}
                              >
                                <span
                                  className={cn(
                                    "text-xs font-bold uppercase leading-none tracking-wide truncate max-w-[200px] block",
                                    isSelected ? "text-zinc-900" : "text-zinc-700",
                                  )}
                                >
                                  {addon.name}
                                </span>
                                {hasDescription && (
                                  <span className="max-w-[200px] truncate text-[12px] font-medium leading-tight text-zinc-500 block">
                                    {addon.description}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="shrink-0 pl-4 text-right">
                              <span className="text-sm font-bold text-zinc-900">
                                +₹{price.toLocaleString("en-IN")}{addon.per_day ? " / day" : ""}
                              </span>
                            </div>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          side="top"
                          align="center"
                          sideOffset={6}
                          className="max-w-[280px] bg-white/80 backdrop-blur-md text-zinc-900 p-3 rounded-lg border border-zinc-200/50 shadow-xl fill-white z-50 animate-in fade-in-0 zoom-in-95"
                        >
                          <div className="font-bold text-xs text-zinc-800 mb-1 capitalize">
                            {addon.name}
                          </div>
                          {addon.description && (
                            <div className="text-[11px] text-zinc-600 leading-normal font-medium">
                              {addon.description}
                            </div>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                })}
              </div>
            </div>
          )}

          {/* B.2. Output & Deliverables Section (Restored) */}
          {displayServiceRates.length > 0 ? (
            (() => {
              const selectedServiceRate = findServiceRate(
                displayServiceRates,
                serviceType,
              );
              const deliverables = resolveServiceDeliverables(
                selectedServiceRate,
                serviceType,
                billingMode,
              );

              if (!deliverables || deliverables.length === 0) return null;

              return (
                (() => {
                  let discountPercent = 0;
                  if (financials.applyDiscount) {
                    if (financials.isFullSuite) {
                      discountPercent = resolveBundleDiscountPercent(
                        selectedServiceRate?.bundle_discount,
                        0,
                      );
                    } else {
                      let percent: unknown;
                      if (serviceType === "mix_mastering") {
                        const mixBilling = parseMixBillingMode(billingMode);
                        if (mixBilling?.variantCode) {
                          const variantEntry = findMixVariantEntry(
                            selectedServiceRate,
                            mixBilling.variantCode,
                          );
                          percent = variantEntry?.bundle_discount;
                        }
                      }
                      if (percent === undefined) {
                        percent = selectedServiceRate?.bundle_discount;
                      }
                      discountPercent = resolveBundleDiscountPercent(percent, 0);
                    }
                  }

                  return (
                    <DeliverablesMasteringList
                      deliverables={deliverables.map(
                        (deliv: {
                          id?: string;
                          name: string;
                          description?: string;
                          price?: string;
                        }) => ({
                          key: deliv.id || deliv.name,
                          name: deliv.name,
                          description: deliv.description?.trim() || undefined,
                          price: parseFloat(deliv.price || "0"),
                        }),
                      )}
                      selectedKeys={outputFormats}
                      onToggle={(key) => {
                        if (outputFormats.includes(key)) {
                          setOutputFormats(
                            outputFormats.filter((f) => f !== key),
                          );
                        } else {
                          setOutputFormats([...outputFormats, key]);
                        }
                      }}
                      applyDiscount={financials.applyDiscount}
                      discountPercent={discountPercent}
                    />
                  );
                })()
              );
            })()
          ) : (details.pricing.service_outputs
            ? details.pricing.service_outputs[serviceType]
            : details.pricing.outputs) &&
            (() => {
              const outputs =
                details.pricing.service_outputs?.[serviceType] ??
                details.pricing.outputs;
              const mockDiscountPercent = 0;
              const descriptions: Record<string, string> = {
                raw_mono_wav:
                  "Single WAV file (mono per character) - Session file",
                combined_mix:
                  "Combined dialogue track (mono/stereo) - Session File",
                sync_session:
                  "Sync Sound - Dialogue synced with picture - Session File",
                foley_stems: "Foley Eg. Footsteps, Cloth, Props, SFX Foley",
                sfx_stems: "Sound Design Hard FX, Ambience, Designed FX",
                combined_sfx_mix: "Combined SFX Mix",
                sync_sfx_session: "Sync Sound Foley/Design Session File",
                stereo: "Standard 2-channel mix for TV & Web",
                stereo_master: "Standard 2-channel mix for TV & Web",
                surround_51: "Cinema standard 6-channel format",
                surround_71: "Enhanced 8-channel theatrical mix",
                atmos: "Immersive 3D object-based audio",
                digital: "Digital streaming optimized master",
                dts: "DTS encoded surround master",
                ref_copy: "Watermarked proxy for review",
                censor_dcp: "Submission format for CBFC",
                theatrical_2k: "Standard cinema projection (2K)",
                theatrical_4k: "Premium cinema projection (4K)",
                ott_master: "Netflix/Amazon compliant IMP/IMF",
                satellite_mxf: "Broadcast standard for TV channels",
                dubbing_master: "Stem separation for localization",
                songs_4k: "Individual song grade & export",
                project_backup: "Complete source project & assets",
                rough_cut: "Initial assembly for story flow",
                fine_cut: "Locked edit with pacing refinement",
                export_web: "H.264/H.265 for YouTube/Socials",
                di_handover: "XML/AAF + Reference for Grading",
                master_ref: "High-res ProRes master file",
                social_promo: "Vertical/Square cuts for Reels",
                dcp_master: "DCP Master Package",
                prores_master: "ProRes 4444 XQ Master",
                stems_delivery: "Full Stems Delivery",
              };

              return (
                <DeliverablesMasteringList
                  deliverables={Object.entries(outputs).map(
                    ([key, price]) => ({
                      key,
                      name: key.replace(/_/g, " "),
                      description:
                        descriptions[key] || "Professional delivery format",
                      price: Number(price),
                    }),
                  )}
                  selectedKeys={outputFormats}
                  onToggle={(key) => {
                    if (outputFormats.includes(key)) {
                      setOutputFormats(outputFormats.filter((f) => f !== key));
                    } else {
                      setOutputFormats([...outputFormats, key]);
                    }
                  }}
                  applyDiscount={financials.applyDiscount}
                  discountPercent={
                    financials.applyDiscount ? mockDiscountPercent : 0
                  }
                />
              );
            })()}

          {/* C. Price Breakdown */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 mb-4 mt-6">
            <Label className="text-[11px] font-bold text-zinc-900 uppercase tracking-widest mb-3 block">
              Price Breakdown
            </Label>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm items-center">
                <span className="text-zinc-500 font-medium">Base Cost</span>
                <span className="font-bold text-zinc-900">
                  ₹{financials.baseCost.toLocaleString()}
                </span>
              </div>
              {financials.operatorCost > 0 && (
                <div className="flex justify-between text-sm items-center">
                  <span className="text-zinc-500 font-medium">Operator Charges</span>
                  <span className="font-bold text-zinc-900">
                    ₹{financials.operatorCost.toLocaleString()}
                  </span>
                </div>
              )}
              {financials.labCost > 0 && (
                <div className="flex justify-between text-sm items-center">
                  <span className="text-zinc-500 font-medium">Lab Charges</span>
                  <span className="font-bold text-zinc-900">
                    ₹{financials.labCost.toLocaleString()}
                  </span>
                </div>
              )}
              {financials.additionalCost > 0 && (
                <div className="flex justify-between text-sm items-center">
                  <span className="text-zinc-500 font-medium">Add-ons</span>
                  <span className="font-bold text-zinc-900">
                    ₹{financials.additionalCost.toLocaleString()}
                  </span>
                </div>
              )}
              {financials.platformFee > 0 && (
                <div className="flex justify-between text-sm items-center">
                  <span className="text-zinc-500 font-medium">
                    Platform Fee
                  </span>
                  <span className="font-bold text-zinc-900">
                    ₹{financials.platformFee.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm items-center pt-2 border-t border-zinc-200/60 mt-1.5">
                <span className="text-zinc-500 font-medium">GST ({financials.taxRate ?? 18}%)</span>
                <span className="font-bold text-zinc-900">
                  ₹{financials.gst.toLocaleString()}
                </span>
              </div>
            </div>


          </div>

          {/* D. Total Cost Summary */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 mb-3">
            <div className="flex justify-between items-center">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">
                  Estimated Total
                </span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 flex items-center w-fit gap-1">
                  <Check className="h-3 w-3" /> All Inclusive
                </span>
              </div>
              <span className="text-2xl font-black text-zinc-900 tracking-tight leading-none">
                ₹{financials.netPayable.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 lg:flex lg:items-center lg:justify-between gap-3">
              <Popover
                open={isBudgetPopoverOpen}
                onOpenChange={setIsBudgetPopoverOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-12 border-zinc-200 text-zinc-700 uppercase tracking-wide hover:bg-zinc-50 transition-all shadow-sm rounded-lg text-[14px] font-semibold! font-[Inter]"
                  >
                    <Calculator className="h-4 w-4" /> Add to Budget
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  side="top"
                  className="w-[320px] p-4 rounded-xl shadow-xl border-zinc-100 bg-white"
                >
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                      Select List
                    </Label>
                    <div className="space-y-1">
                      {budgetData?.data?.map((list: any) => (
                        <div
                          key={list?.id}
                          onClick={() => {
                            setSelectedBudgetList(list);
                            setIsBudgetPopoverOpen(false);
                            setIsBudgetSuccessOpen(true);
                            const addPromise = addRentalToBudget(
                              product?.id,
                              {
                                ...rentalConfig,
                                callsheet: selectedBudgetCallsheetIds.length > 0
                                  ? selectedBudgetCallsheetIds
                                  : callSheets.map((cs) => cs.id),
                              },
                              list?.id
                            );
                            toast.promise(addPromise, {
                              loading: "Adding to budget...",
                              success: "Added to budget successfully!",
                              error: "Failed to add to budget",
                            });
                          }}
                          className={cn(
                            "flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all",
                            selectedBudgetList?.id === list?.id
                              ? "bg-emerald-50 text-emerald-900"
                              : "hover:bg-zinc-50 text-zinc-900",
                          )}
                        >
                          <span className="text-sm font-bold">
                            {list?.title}
                          </span>
                          {selectedBudgetList?.id === list?.id && (
                            <Plus className="h-4 w-4 text-emerald-600" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <Dialog
                open={isBudgetSuccessOpen}
                onOpenChange={setIsBudgetSuccessOpen}
              >
                <DialogContent className="sm:max-w-[400px] p-6 gap-0">
                  <DialogTitle className="sr-only">Added to Budget</DialogTitle>
                  <DialogDescription className="sr-only">
                    Success confirmation
                  </DialogDescription>
                  <div className="flex flex-col items-center justify-center text-center pt-2">
                    <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-300">
                      <Check className="h-8 w-8 text-emerald-600" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 mb-2">
                      Successfully Added
                    </h3>
                    <p className="text-zinc-500 text-sm mb-8 leading-relaxed">
                      Estimated cost of{" "}
                      <span className="font-bold text-zinc-900">
                        ₹{financials.netPayable.toLocaleString()}
                      </span>{" "}
                      has been added to your{" "}
                      <span className="font-semibold text-zinc-900">
                        {selectedBudgetList?.title}
                      </span>
                      .
                    </p>
                    <DialogClose asChild>
                      <Button className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200 h-12 rounded-xl text-base font-semibold">
                        Done
                      </Button>
                    </DialogClose>
                  </div>
                </DialogContent>
              </Dialog>

              <Button
                onClick={() => setIsBookingOpen(true)}
                className="h-12 lg:flex-1 bg-[#4880FF] hover:bg-[#4880FF]/90 text-white font-bold uppercase tracking-wide shadow-sm transition-all hover:-translate-y-0.5 rounded-lg text-[14px]"
              >
                <CalendarDays className="h-4 w-4" /> Book Now
              </Button>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <button className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-dashed border-zinc-300 text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:border-zinc-400 hover:bg-zinc-50 transition-all group text-[14px]">
                  <MessageCircle className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#4880FF] transition-colors" />
                  <span className="text-[14px]">Need a custom package?</span>
                  <span className="text-[#4880FF] font-semibold group-hover:underline text-[14px]">
                    Request Quote
                  </span>
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-[#4880FF]" />
                    Request Custom Quote
                  </DialogTitle>
                  <DialogDescription className="text-xs text-zinc-500">
                    Direct request to studio. Your details go straight to the
                    agency — no middlemen.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-5 py-2">
                  {/* ── Studio Context Card (Dynamic) ── */}
                  <div className="flex items-start gap-3 rounded-xl bg-zinc-50 border border-zinc-100 p-3.5">
                    <div className="h-10 w-10 rounded-lg bg-zinc-200 overflow-hidden shrink-0">
                      <ImageWithFallback
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-zinc-900 text-sm truncate">
                        {product.title}
                      </p>
                      <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" />{" "}
                        {product.location || "India"}
                        <span className="text-zinc-300">•</span>
                        <span className="uppercase tracking-wider font-semibold text-zinc-400">
                          {product.subType}
                        </span>
                        {product.rating && (
                          <>
                            <span className="text-zinc-300">•</span>
                            <Star className="h-3 w-3 text-amber-400 fill-amber-400" />{" "}
                            {product.rating}
                          </>
                        )}
                      </p>
                      {details.badges && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {details.badges.slice(0, 5).map((b: string) => (
                            <Badge
                              key={b}
                              variant="outline"
                              className="text-[9px] h-4 px-1.5 bg-white border-zinc-200 text-zinc-500 font-medium"
                            >
                              {b}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ── Section 1: Producer & Project Info ── */}
                  <ProducerAndProjectInfo />

                  {/* ── Section 2: Services Required (DYNAMIC per subType) ── */}
                  <DynamicServicesRequired
                    product={product}
                    isAudio={isAudio}
                    isDI={isDI}
                  />

                  {/* ── Section 3: Studio Rate Reference (DYNAMIC) ── */}
                  <StudioRateReference
                    product={product}
                    isAudio={isAudio}
                    isDI={isDI}
                    isVFX={isVFX}
                    details={details}
                  />

                  {/* ── Section 4: Deliverables (DYNAMIC from service_outputs) ── */}
                  {details.pricing.service_outputs && (
                    <Deliverables details={details} />
                  )}

                  {/* ── Section 5: Schedule & Budget ── */}
                  <ScheduleAndBudget />

                  {/* ── Section 6: Requirements (Dynamic placeholder) ── */}
                  <div className="space-y-1 pt-1">
                    <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                      <Info className="h-3 w-3" /> Detailed Brief for Studio
                    </h4>
                    <div className="h-px bg-zinc-100" />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="cq-reqs" className="text-xs">
                      Tell the studio exactly what you need{" "}
                      <span className="text-rose-500">*</span>
                    </Label>
                    <textarea
                      id="cq-reqs"
                      className="flex min-h-[110px] w-full rounded-md border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder={
                        isAudio
                          ? "Describe your audio requirements…\n• Number of characters & dialogue lines for dubbing\n• How many reels / total runtime for mixing\n• Atmos or 5.1/7.1? Any reference film for sound design?\n• Number of songs to record & mix\n• Delivery timeline & OTT platform specs if any"
                          : isVFX
                            ? "Describe your VFX requirements…\n• Total VFX shot count & complexity (simple/medium/heavy)\n• Types: CGI characters, set extensions, wire removal, etc.\n• Need Virtual Production / LED Volume stage?\n• Reference films for VFX look\n• Shot breakdown document available?"
                            : isDI
                              ? "Describe your DI requirements…\n• Total runtime & number of reels\n• HDR / Dolby Vision required?\n• Reference films for color look / mood\n• Camera & codec used (ARRI, RED, Sony, etc.)\n• DCP / OTT delivery specs needed?"
                              : product.subType === "Post-Production"
                                ? "Describe your post-production requirements…\n• Current stage: rushes / rough cut / fine cut?\n• Offline + DI combo or just one service?\n• Total runtime & number of reels\n• Delivery: DCP, OTT (Netflix/Amazon spec), Satellite?\n• Any specific NLE or grading system preference?"
                                : product.subType === "Editing"
                                  ? "Describe your editing requirements…\n• Current stage: raw rushes / assembly / rough cut?\n• Total footage hours & final expected runtime\n• NLE preference: Avid / Premiere / FCP?\n• Need promo / trailer cuts as well?\n• DI handover format required?"
                                  : "Describe your requirements in detail…\n• Duration of shoot & location\n• Equipment specs needed\n• Operator included or self-operated?\n• Insurance & transport needs"
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="cq-ref" className="text-xs">
                        Reference Work / Links
                      </Label>
                      <Input
                        id="cq-ref"
                        placeholder="YouTube / Vimeo / Drive link…"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="cq-special" className="text-xs">
                        Special Instructions
                      </Label>
                      <Input
                        id="cq-special"
                        placeholder="NDA, security, specific panel…"
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>

                  {/* ── Section 7: Contact Preference ── */}
                  <div className="space-y-1 pt-1">
                    <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                      <MessageCircle className="h-3 w-3" /> How Should the
                      Studio Reach You?
                    </h4>
                    <div className="h-px bg-zinc-100" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="cq-email" className="text-xs">
                        Email <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="cq-email"
                        type="email"
                        placeholder="producer@example.com"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="cq-phone" className="text-xs">
                        Phone / WhatsApp
                      </Label>
                      <Input
                        id="cq-phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Preferred Contact Method</Label>
                    <div className="flex gap-2">
                      {["Email", "WhatsApp", "Phone Call", "Studio Visit"].map(
                        (method) => (
                          <label
                            key={method}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-600 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-900 has-[:checked]:font-medium"
                          >
                            <input
                              type="radio"
                              name="cq-contact-pref"
                              value={method.toLowerCase()}
                              className="accent-[#4880FF] h-3 w-3"
                              defaultChecked={method === "Email"}
                            />
                            {method}
                          </label>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Info Banner */}
                  <div className="flex gap-3 items-start rounded-xl bg-[#4880FF]/5 border border-[#4880FF]/10 p-3 mt-1">
                    <Shield className="h-4 w-4 text-[#4880FF] mt-0.5 shrink-0" />
                    <div className="text-[11px] text-zinc-600 leading-relaxed">
                      <span className="font-semibold text-zinc-800">
                        Direct &amp; Confidential:
                      </span>{" "}
                      This request goes directly to{" "}
                      <span className="font-semibold text-zinc-800">
                        {product.title}
                      </span>
                      . No middlemen. All communications are confidential. GST
                      (if applicable) will be detailed in the
                      studio&apos;s quote. Platform fee of 3% applies on confirmed
                      bookings.
                    </div>
                  </div>
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2 pt-2 border-t border-zinc-100">
                  <DialogClose asChild>
                    <Button
                      variant="outline"
                      className="sm:w-auto w-full rounded-lg h-9 text-sm"
                    >
                      Cancel
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      type="submit"
                      className="sm:w-auto w-full bg-[#4880FF] hover:bg-[#4880FF]/90 rounded-lg gap-2 h-9 text-sm"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      Send Request to{" "}
                      {product.title?.split(" ").slice(0, 2).join(" ") ||
                        "Studio"}
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
};
