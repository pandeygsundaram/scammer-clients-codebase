"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CreditCard,
  Headphones,
  Info,
  Mic2,
  MonitorPlay,
  Palette,
  Scissors,
  Sliders,
  Volume2,
} from "lucide-react";
import { addDays, differenceInDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { serviceConfig } from "../../config/addStudio";
import { ServicePricing, StudioType } from "../../types/addStudio";
import { formServicesToPreviewRates } from "../../utils/formServicesToPreviewRates";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { RateOptionsTiles } from "@/features/budget/rental/components/RateOptionsTiles";
import { calculateCommercials } from "@/features/budget/rental/utils";
import { findServiceRate, resolveDefaultBillingMode as resolveServiceBillingMode } from "@/lib/rental/serviceRates";
import {
  buildMixBillingMode,
  filterMixVariantDisplayRates,
  findMixVariantEntry,
  getVariantRateEntries,
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  parseMixBillingMode,
  resolveServiceDeliverables,
  resolveVariantCode,
} from "@/lib/rental/mixMastering";

type BookingFormViewProps = {
  services: Record<string, ServicePricing>;
  studioType: StudioType;
};

const SERVICE_ICONS: Record<string, typeof Mic2> = {
  voice_dialogue: Mic2,
  sound_design: Volume2,
  mix_mastering: Sliders,
  full_suite: Headphones,
  editing: Scissors,
  di_colourist: Palette,
  full_suite_video: MonitorPlay,
};

export const BookingFormView = ({
  services,
  studioType,
}: BookingFormViewProps) => {
  const isAudio = studioType === "Audio";
  const isPost = studioType === "Video";
  const isVFX = false;

  const previewRates = useMemo(
    () => formServicesToPreviewRates(services, studioType),
    [services, studioType],
  );

  const productDetails = useMemo(
    () => ({
      details: {
        assets_details: {
          service_rates: previewRates,
        },
      },
    }),
    [previewRates],
  );

  const enabledServices = useMemo(
    () =>
      serviceConfig[studioType].filter((entry) => services[entry.key]?.enabled),
    [services, studioType],
  );

  const [serviceType, setServiceType] = useState("");
  const [billingMode, setBillingMode] = useState("");
  const [quantity, setQuantity] = useState(2);
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [timeSlot, setTimeSlot] = useState({ start: "11:00", end: "13:00" });
  const [selectedDays, setSelectedDays] = useState<number[]>([
    0, 1, 2, 3, 4, 5,
  ]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 3),
  });
  const [outputFormats, setOutputFormats] = useState<string[]>([]);
  const [bundleItems, setBundleItems] = useState({
    dubbing: true,
    sfx: true,
    mixing: true,
    songs: true,
    editing: true,
    di: true,
    cgi: true,
    comp: true,
    advanced: true,
  });
  const [fullSuiteMixType, setFullSuiteMixType] = useState<
    "5.1" | "7.1" | "atmos"
  >("5.1");
  const [applyTDS, setApplyTDS] = useState(false);

  const selectedServiceRate = useMemo(
    () => findServiceRate(previewRates, serviceType),
    [previewRates, serviceType],
  );

  const activeRate = useMemo(() => {
    const mixBilling = parseMixBillingMode(billingMode);
    if (serviceType === "mix_mastering" && mixBilling) {
      const variantEntry = findMixVariantEntry(
        selectedServiceRate,
        mixBilling.variantCode,
      );
      return getVariantRateEntries(variantEntry, selectedServiceRate).find(
        (rate: any) => rate.rate_type?.code === mixBilling.rateCode,
      );
    }
    return selectedServiceRate?.rates?.find(
      (rate: any) => rate.rate_type?.code === billingMode,
    );
  }, [selectedServiceRate, billingMode, serviceType]);

  const isHourlyBilling = activeRate?.rate_type?.unit === "hour";
  const isDailyBilling = activeRate?.rate_type?.unit === "day";

  const financials = useMemo(() => {
    if (!previewRates.length || !serviceType) {
      return {
        baseCost: 0,
        labCost: 0,
        additionalCost: 0,
        platformFee: 0,
        subTotal: 0,
        gst: 0,
        grossTotal: 0,
        tds: 0,
        netPayable: 0,
        advanceAmount: 0,
        applyDiscount: false,
        isFullSuite: false,
        discountAmount: 0,
      };
    }

    return calculateCommercials(
      billingMode,
      serviceType,
      quantity,
      {},
      bundleItems,
      fullSuiteMixType,
      isAudio,
      isPost,
      isVFX,
      outputFormats,
      false,
      applyTDS,
      0,
      productDetails,
    );
  }, [
      billingMode,
      serviceType,
      quantity,
      bundleItems,
      fullSuiteMixType,
      isAudio,
      isPost,
      isVFX,
      outputFormats,
      applyTDS,
      productDetails,
      previewRates.length,
  ]);

  const previewRatesKey = useMemo(
    () => JSON.stringify(previewRates),
    [previewRates],
  );
  const lastPreviewRatesKeyRef = useRef("");

  useEffect(() => {
    if (enabledServices.length === 0) {
      setServiceType("");
      setBillingMode("");
      return;
    }

    const isValidSelection = enabledServices.some(
      (entry) => entry.key === serviceType,
    );
    const active = isValidSelection
      ? findServiceRate(previewRates, serviceType)
      : undefined;

    if (!active) {
      const firstKey = enabledServices[0].key;
      const firstService = findServiceRate(previewRates, firstKey);
      setServiceType(firstKey);
      if (firstService) {
        setBillingMode(resolveServiceBillingMode(firstService, firstKey));
      }
      lastPreviewRatesKeyRef.current = previewRatesKey;
      return;
    }

    if (lastPreviewRatesKeyRef.current !== previewRatesKey) {
      const currentBillingValid =
        serviceType === "mix_mastering"
          ? !!parseMixBillingMode(billingMode)
          : billingMode === "movie_pkg" ||
            selectedServiceRate?.rates?.some(
              (rate: any) => rate.rate_type?.code === billingMode,
            );

      if (!currentBillingValid) {
        setBillingMode(resolveServiceBillingMode(active, serviceType));
      }
      lastPreviewRatesKeyRef.current = previewRatesKey;
    }
  }, [
    previewRates,
    previewRatesKey,
    serviceType,
    billingMode,
    selectedServiceRate,
    enabledServices,
  ]);

  useEffect(() => {
    if (!serviceType || previewRates.length === 0) return;

    const activeService = findServiceRate(previewRates, serviceType);
    if (!activeService) return;

    if (serviceType === "mix_mastering" && activeService.variant?.length) {
      const parsedMix = parseMixBillingMode(billingMode);
      if (!parsedMix) {
        setBillingMode(resolveServiceBillingMode(activeService, serviceType));
      }
      return;
    }

    const parsedMix = parseMixBillingMode(billingMode);
    if (parsedMix) {
      setBillingMode(resolveServiceBillingMode(activeService, serviceType));
      return;
    }

    const hasBillingMode = activeService.rates?.some(
      (rate: any) => rate.rate_type?.code === billingMode,
    );
    if (!hasBillingMode && billingMode !== "movie_pkg") {
      setBillingMode(resolveServiceBillingMode(activeService, serviceType));
    }
  }, [serviceType, previewRates, billingMode]);

  useEffect(() => {
    setOutputFormats([]);
  }, [serviceType]);

  useEffect(() => {
    if (isHourlyBilling && timeSlot.start && timeSlot.end) {
      const startH =
        parseInt(timeSlot.start.split(":")[0], 10) +
        parseInt(timeSlot.start.split(":")[1] || "0", 10) / 60;
      const endH =
        parseInt(timeSlot.end.split(":")[0], 10) +
        parseInt(timeSlot.end.split(":")[1] || "0", 10) / 60;
      const hoursPerDay = Math.max(0, endH - startH);

      if (isMultiDay && dateRange?.from && dateRange?.to) {
        let count = 0;
        let curr = new Date(dateRange.from);
        const end = new Date(dateRange.to);
        while (curr <= end) {
          const dayIndex = (curr.getDay() + 6) % 7;
          if (selectedDays.includes(dayIndex)) count++;
          curr = addDays(curr, 1);
        }
        const total = Math.ceil(count * hoursPerDay);
        if (total > 0) setQuantity(total);
      } else {
        const total = Math.ceil(hoursPerDay);
        if (total > 0) setQuantity(total);
      }
    } else if (isDailyBilling) {
      if (isMultiDay && dateRange?.from && dateRange?.to) {
        const totalDays = differenceInDays(dateRange.to, dateRange.from) + 1;
        if (totalDays > 0) setQuantity(totalDays);
      } else {
        setQuantity(1);
      }
    }
  }, [
    isHourlyBilling,
    isDailyBilling,
    isMultiDay,
    dateRange,
    timeSlot,
    selectedDays,
  ]);

  const prevBillingServiceRef = useRef({ billingMode, serviceType });
  useEffect(() => {
    const unit = activeRate?.rate_type?.unit;
    const prev = prevBillingServiceRef.current;
    const modeChanged =
      prev.billingMode !== billingMode || prev.serviceType !== serviceType;
    prevBillingServiceRef.current = { billingMode, serviceType };

    if (
      modeChanged &&
      (unit === "minute" || unit === "min" || unit === "reel")
    ) {
      setQuantity(1);
    }
  }, [billingMode, serviceType, activeRate]);

  const availableMixTypes = useMemo((): Array<"5.1" | "7.1" | "atmos"> => {
    const mixingService = findServiceRate(previewRates, "mix_mastering");
    if (!mixingService?.variant?.length) {
      return ["5.1", "7.1", "atmos"];
    }

    return (["5.1", "7.1", "atmos"] as const).filter((mixType) => {
      const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[mixType];
      return mixingService.variant.some(
        (entry: { variant?: { code?: string }; code?: string }) =>
          resolveVariantCode(entry) === variantCode,
      );
    });
  }, [previewRates]);

  useEffect(() => {
    if (
      availableMixTypes.length > 0 &&
      !availableMixTypes.includes(fullSuiteMixType)
    ) {
      setFullSuiteMixType(availableMixTypes[0]);
    }
  }, [availableMixTypes, fullSuiteMixType]);

  const deliverables = useMemo(
    () => resolveServiceDeliverables(selectedServiceRate, serviceType, billingMode),
    [selectedServiceRate, serviceType, billingMode],
  );

  if (enabledServices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="relative mb-5">
          <div className="h-16 w-16 rounded-2xl bg-[#007FFF]/8 border border-[#007FFF]/10 flex items-center justify-center">
            <CreditCard className="h-7 w-7 text-[#007FFF]/25" />
          </div>
          <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#007FFF]/15 animate-pulse" />
        </div>
        <h4 className="text-[14px] font-semibold text-zinc-400">
          Booking form preview
        </h4>
        <p className="text-[12px] text-zinc-400 mt-1.5 max-w-[240px] leading-relaxed">
          Enable services in the &quot;Services &amp; Payment&quot; tab to see
          how the producer booking form will appear.
        </p>
      </div>
    );
  }

  return (
      <div className="px-4 py-4 space-y-4">
        <div>
        <Label className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2 block">
            Select Service
        </Label>
        <div
          className={cn(
            "grid gap-1.5",
            enabledServices.length <= 3 ? "grid-cols-3" : "grid-cols-4",
          )}
        >
          {enabledServices.map((entry) => {
            const id = entry.key;
            const IconComponent = SERVICE_ICONS[id] || Info;

            return (
              <button
                key={id}
                type="button"
                onClick={() => setServiceType(id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2 min-h-[64px] text-center transition-all",
                  serviceType === id
                    ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                    : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300",
                )}
              >
                <IconComponent
                  className={cn(
                    "h-3.5 w-3.5",
                    serviceType === id ? "text-white" : "text-zinc-400",
                  )}
                />
                <span
                  className={cn(
                    "text-[9px] font-semibold leading-tight uppercase line-clamp-2",
                    serviceType === id ? "text-white" : "text-zinc-600",
                  )}
                >
                  {entry.label
                    .replace(" Recording", "")
                    .replace(" & Dialogue", " &\nDialogue")
                    .replace("Full Suite Studio", "Full\nSuite")}
                </span>
              </button>
            );
          })}
        </div>
        </div>

      {serviceType && (
        <RateOptionsTiles
          serviceType={serviceType}
          isAudio={isAudio}
          details={{}}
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
        />
      )}

      {deliverables.length > 0 && (() => {
        let discountPercent = 0;
        if (financials.isFullSuite) {
          discountPercent = selectedServiceRate?.bundle_discount ? Number(selectedServiceRate.bundle_discount) : 50;
        } else {
          let percent: number | undefined;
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
          discountPercent = percent ? Number(percent) : 30;
        }

        return (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold">
                Deliverables &amp; Mastering
              </Label>
              {financials.applyDiscount && (
                <Badge
                  variant="secondary"
                  className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 text-[9px] border-none px-1.5 h-4 font-bold"
                >
                  {discountPercent}% BUNDLE SAVE
                </Badge>
              )}
            </div>
            <div className="space-y-1.5">
              {deliverables.map((deliv: any) => {
                const key = deliv.id || deliv.name;
                const isSelected = outputFormats.includes(key);
                const originalPrice = parseFloat(deliv.price || "0");
                const discountedPrice = financials.applyDiscount
                  ? Math.ceil(originalPrice * (1 - discountPercent / 100))
                  : originalPrice;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setOutputFormats(outputFormats.filter((item) => item !== key));
                    } else {
                      setOutputFormats([...outputFormats, key]);
                    }
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all",
                    isSelected
                      ? "border-zinc-900 bg-white shadow-sm"
                      : "border-zinc-100 bg-zinc-50/50 hover:border-zinc-200",
                  )}
                >
                  <div
                    className={cn(
                      "h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center",
                      isSelected
                        ? "border-zinc-900 bg-zinc-900"
                        : "border-zinc-300",
                    )}
                  >
                    {isSelected && (
                      <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                    )}
                  </div>
                      <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold text-zinc-800 uppercase tracking-wide truncate">
                      {deliv.name}
                        </p>
                    {deliv.description && (
                        <p className="text-[9px] text-zinc-400 truncate">
                        {deliv.description}
                      </p>
                    )}
                  </div>
                  {originalPrice > 0 && (
                    <span className="text-[12px] font-semibold text-zinc-700 shrink-0">
                      {financials.applyDiscount ? (
                        <>
                          <span className="text-[10px] text-zinc-400 line-through mr-1">
                            +₹{originalPrice.toLocaleString()}
                          </span>
                          +₹{discountedPrice.toLocaleString()}
                        </>
                      ) : (
                        <>+₹{originalPrice.toLocaleString()}</>
                      )}
                      </span>
                    )}
                </button>
              );
            })}
                  </div>
                </div>
              );
            })()}

      {serviceType && (
        <>
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3 space-y-1.5">
            <Label className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest block mb-1">
              Price Breakdown
            </Label>
            <div className="flex justify-between text-[11px] items-center">
              <span className="text-zinc-500 font-medium">Base Cost</span>
              <span className="font-bold text-zinc-900">
                ₹{financials.baseCost.toLocaleString()}
              </span>
                    </div>
            {financials.labCost > 0 && (
              <div className="flex justify-between text-[11px] items-center">
                <span className="text-zinc-500 font-medium">Lab Charges</span>
                <span className="font-bold text-zinc-900">
                  ₹{financials.labCost.toLocaleString()}
                      </span>
                </div>
              )}
            {financials.platformFee > 0 && (
              <div className="flex justify-between text-[11px] items-center">
                <span className="text-zinc-500 font-medium">Platform Fee</span>
                <span className="font-bold text-zinc-900">
                  ₹{financials.platformFee.toLocaleString()}
                      </span>
                </div>
              )}
            <div className="flex justify-between text-[11px] items-center pt-1.5 border-t border-zinc-200/60">
              <span className="text-zinc-500 font-medium">GST (18%)</span>
              <span className="font-bold text-zinc-900">
                ₹{financials.gst.toLocaleString()}
                      </span>
                  </div>
            <div className="flex items-center justify-between pt-1 border-t border-zinc-200/60">
              <div className="flex items-center gap-1.5">
                <Label
                  htmlFor="preview-tds"
                  className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest cursor-pointer"
                >
                  Apply TDS (2%)
                </Label>
                <Switch
                  id="preview-tds"
                  checked={applyTDS}
                  onCheckedChange={setApplyTDS}
                  className="scale-75 origin-left"
                />
                          </div>
              {applyTDS && (
                <span className="text-[11px] font-bold text-zinc-900">
                  - ₹{financials.tds.toLocaleString()}
                            </span>
                )}
            </div>
          </div>

          <div className="bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5">
            <div className="flex justify-between items-center gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] font-bold text-zinc-900 uppercase tracking-widest">
                  Estimated Total
                  </span>
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex items-center w-fit gap-0.5">
                  <Check className="h-2.5 w-2.5" /> All Inclusive
                  </span>
                </div>
              <span className="text-lg font-black text-zinc-900 tracking-tight leading-none">
                ₹{financials.netPayable.toLocaleString()}
              </span>
            </div>
          </div>
        </>
        )}
      </div>
  );
};
