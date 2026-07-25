import { Label } from "@/components/ui/label";
import { BundleOption } from "./BundleOption";
import { RateOption } from "./RateOptions";
import { CalendarDays, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import DatePicker from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import { SetStateAction, useMemo } from "react";
import { countBookingDays, DEFAULT_REEL_DISCOUNT_TIERS, normalizeRateDiscounts } from "../utils";
import { useBudgetStore } from "@/store/useBudgetStore";
import {
  findServiceRate,
  getStudioDisplayServiceRates,
  isFullSuiteServiceType,
} from "@/lib/rental/serviceRates";
import {
  buildMixBillingMode,
  filterMixVariantDisplayRates,
  findMixVariantEntry,
  getVariantRateEntries,
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  parseMixBillingMode,
  resolveVariantCode,
  resolveVariantFullMoviePackage,
  resolveVariantName,
} from "@/lib/rental/mixMastering";
import {
  getAvailableFullSuiteMixOptions,
  getDubbingSuiteHours,
  getDubbingSuitePrice,
  getDiColourSuitePrice,
  getFullSuiteMixLabel,
  getFullSuiteMixMaxMinutes,
  getFullSuiteMixPrice,
  getOfflineEditingSuitePrice,
  getSongRecordingCount,
  getSongRecordingPrice,
  getSoundDesignSuitePrice,
  isFullSuiteComponentActive,
} from "@/lib/rental/fullSuiteBundle";

type RateOptionsTilesProps = {
  serviceType: string;
  isAudio: boolean;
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
  productDetails?: any;
  operatorShift?: string[];
  setOperatorShift?: React.Dispatch<React.SetStateAction<string[]>>;
};

export const RateOptionsTiles = ({
  serviceType,
  isAudio,
  details: rawDetails,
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
  isPost,
  productDetails,
  operatorShift = ["regular"],
  setOperatorShift,
}: RateOptionsTilesProps) => {
  const { lists, activeListId, shootingDays } = useBudgetStore();
  const selectedBudgetCallsheetIds = useMemo(() => {
    const selectedBudgetList = lists.find((l) => l.id === activeListId) || null;
    if (!selectedBudgetList?.id) return [];
    const days = shootingDays.filter((d) => d.listId === selectedBudgetList.id);
    const ids = new Set<string>();
    days.forEach((d) => {
      d.callSheetIds.forEach((id) => ids.add(id));
    });
    return Array.from(ids);
  }, [lists, activeListId, shootingDays]);

  const details = useMemo(
    () => ({
      ...rawDetails,
      pricing: rawDetails?.pricing || {},
    }),
    [rawDetails],
  );

  const assetsDetails = productDetails?.details?.assets_details;
  const serviceRates = useMemo(
    () => getStudioDisplayServiceRates(assetsDetails),
    [assetsDetails],
  );
  const hasDynamicRates = serviceRates && serviceRates.length > 0;
  // Live preview uses productDetails rates with `details={{}}`; skip static
  // fallback unless marketplace-style `details.pricing` is present.
  const staticPricing = details?.pricing;

  const selectedServiceRate = findServiceRate(serviceRates, serviceType);
  const mixVariantEntries = selectedServiceRate?.variant || [];
  const hasMixVariantRates =
    hasDynamicRates &&
    serviceType === "mix_mastering" &&
    mixVariantEntries.length > 0;
  const parsedMixBilling = parseMixBillingMode(billingMode);
  const activeRate = selectedServiceRate?.rates?.find(
    (r: any) => r.rate_type?.code === billingMode
  );

  const ratePlansCount = useMemo(() => {
    if (hasMixVariantRates) {
      return mixVariantEntries.length;
    }
    if (hasDynamicRates && selectedServiceRate?.rates) {
      const uniqueCodes = new Set(
        selectedServiceRate.rates
          .map((r: any) => r.rate_type?.code)
          .filter(Boolean)
      );
      return uniqueCodes.size;
    }
    // Static fallback options count based on service type
    if (serviceType === "voice_dialogue") return 2;
    if (serviceType === "sound_design") return 2;
    if (serviceType === "editing") return 2;
    if (serviceType === "di_colourist") return 2;
    return 0;
  }, [hasMixVariantRates, mixVariantEntries, hasDynamicRates, selectedServiceRate, serviceType]);

  const bookingDayCount = useMemo(
    () => (isMultiDay ? countBookingDays(dateRange, selectedDays) : 0),
    [isMultiDay, dateRange, selectedDays],
  );

  const fullSuiteMixOptions = useMemo(() => {
    if (!hasDynamicRates || !isFullSuiteServiceType(serviceType)) {
      return [
        { id: "5.1", label: "5.1 Surround" },
        { id: "7.1", label: "7.1 Surround" },
        { id: "atmos", label: "Dolby Atmos" },
      ];
    }

    return getAvailableFullSuiteMixOptions(serviceRates);
  }, [hasDynamicRates, serviceType, serviceRates]);

  const selectedFullSuiteMix = fullSuiteMixOptions.find(
    (option) => option.id === fullSuiteMixType,
  );

  const getQuantityInputLabel = (unit: string) => {
    if (unit === "hour") return "Hours";
    if (unit === "day") return "Days";
    if (unit === "minute" || unit === "min") return "Minutes";
    if (unit === "reel") return "Reels";
    return "Qty";
  };

  const formatRateUnit = (unit?: string, isFixed?: boolean) => {
    if (isFixed || !unit) return "fixed";
    return `/ ${unit}`;
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest flex items-baseline gap-1.5">
        {isFullSuiteServiceType(serviceType) ? (
          "Configure Package"
        ) : (
          <>
            <span>Select Rate Plan</span>
            {ratePlansCount > 0 && (
              <span className="text-xs font-bold text-zinc-400 normal-case tracking-normal">
                ({ratePlansCount} rate plans)
              </span>
            )}
          </>
        )}
      </Label>
      <div className="grid grid-cols-1 gap-2">
        {/* DYNAMIC RATES LOGIC */}
        {hasDynamicRates && isFullSuiteServiceType(serviceType) && (
          <div className="space-y-2">
            {isAudio ? (
              <>
                {isFullSuiteComponentActive(serviceRates, "dubbing") && (
                  <BundleOption
                    label="Dubbing Suite"
                    sub={
                      getDubbingSuiteHours(serviceRates)
                        ? `Complete Package (${getDubbingSuiteHours(serviceRates)} Hrs)`
                        : "Complete Package"
                    }
                    price={getDubbingSuitePrice(serviceRates)}
                    checked={bundleItems.dubbing}
                    onCheckedChange={(c: boolean) =>
                      setBundleItems((prev) => ({ ...prev, dubbing: c }))
                    }
                  />
                )}
                {isFullSuiteComponentActive(serviceRates, "songs") && (
                  <BundleOption
                    label="Song Recording"
                    sub={
                      getSongRecordingCount(serviceRates)
                        ? `Album Package (${getSongRecordingCount(serviceRates)} Songs)`
                        : "Album Package"
                    }
                    price={getSongRecordingPrice(serviceRates)}
                    checked={bundleItems.songs}
                    onCheckedChange={(c: boolean) =>
                      setBundleItems((prev) => ({ ...prev, songs: c }))
                    }
                  />
                )}
                {isFullSuiteComponentActive(serviceRates, "sfx") && (
                  <BundleOption
                    label="Sound Design (SFX)"
                    sub="Feature Length Package"
                    price={getSoundDesignSuitePrice(serviceRates)}
                    checked={bundleItems.sfx}
                    onCheckedChange={(c: boolean) =>
                      setBundleItems((prev) => ({ ...prev, sfx: c }))
                    }
                  />
                )}
                {isFullSuiteComponentActive(serviceRates, "mixing") && (
                  <BundleOption
                    label="Mixing & Mastering"
                    sub={
                      (selectedFullSuiteMix?.label ||
                        getFullSuiteMixLabel(serviceRates, fullSuiteMixType)) +
                      (getFullSuiteMixMaxMinutes(serviceRates, fullSuiteMixType)
                        ? ` (Up to ${getFullSuiteMixMaxMinutes(serviceRates, fullSuiteMixType)} mins)`
                        : " Package")
                    }
                    price={getFullSuiteMixPrice(serviceRates, fullSuiteMixType)}
                    checked={bundleItems.mixing}
                    onCheckedChange={(c: boolean) =>
                      setBundleItems((prev) => ({ ...prev, mixing: c }))
                    }
                  />
                )}
                {bundleItems.mixing && fullSuiteMixOptions.length > 0 && (
                  <div className="pl-3 flex gap-2 mt-1 mb-2 flex-wrap">
                    {fullSuiteMixOptions.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setFullSuiteMixType(type.id as any)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all uppercase whitespace-nowrap",
                          fullSuiteMixType === type.id
                            ? "bg-[#4880FF] text-white border-[#4880FF] shadow-sm"
                            : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300 hover:text-zinc-600",
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : isPost ? (
              <>
                {isFullSuiteComponentActive(serviceRates, "editing") && (
                  <BundleOption
                    label="Offline Editing"
                    sub="Complete Feature Package"
                    price={getOfflineEditingSuitePrice(serviceRates)}
                    checked={bundleItems.editing}
                    onCheckedChange={(c: boolean) =>
                      setBundleItems((prev) => ({ ...prev, editing: c }))
                    }
                  />
                )}
                {isFullSuiteComponentActive(serviceRates, "di") && (
                  <BundleOption
                    label="DI & Colour Grading"
                    sub="Complete Feature Package"
                    price={getDiColourSuitePrice(serviceRates)}
                    checked={bundleItems.di}
                    onCheckedChange={(c: boolean) =>
                      setBundleItems((prev) => ({ ...prev, di: c }))
                    }
                  />
                )}
              </>
            ) : null}
          </div>
        )}

        {hasMixVariantRates && (
          <div
            className={cn(
              "pb-2 pr-0.5",
              mixVariantEntries.length > 3 && "max-h-[250px] overflow-y-auto pr-1.5 scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent"
            )}
          >
            <Accordion
              type="single"
              collapsible
              defaultValue={
                parsedMixBilling?.variantCode ||
                resolveVariantCode(mixVariantEntries[0]) ||
                undefined
              }
              className="space-y-3"
            >
              {mixVariantEntries.map((variantEntry: any) => {
              const variantCode = resolveVariantCode(variantEntry);
              if (!variantCode) return null;

              const variantName = resolveVariantName(variantEntry);
              const variantRates = filterMixVariantDisplayRates(
                getVariantRateEntries(variantEntry, selectedServiceRate),
              );
              const moviePackage = resolveVariantFullMoviePackage(variantEntry);
              const fullMoviePrice = parseFloat(
                moviePackage.fullPackagePrice ||
                  variantEntry.full_movie_price ||
                  "0",
              );
              const isVariantActive = billingMode.startsWith(`${variantCode}|`);

              return (
                <AccordionItem
                  key={variantEntry.id || variantCode}
                  value={variantCode}
                  className="group rounded-xl border border-b! border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
                >
                  <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                        {variantName.replace(" Mix", "")}
                      </Label>
                      {isVariantActive && (
                        <Badge
                          variant="secondary"
                          className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                        >
                          Active
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                    <div className="space-y-1">
                      {variantRates.map((rate: any) => {
                        const rateCode = rate.rate_type?.code;
                        if (!rateCode) return null;

                        const price = parseFloat(rate.price || "0");
                        const unit = rate.rate_type?.unit;
                        const isFixed = rate.rate_type?.is_fixed;
                        const isQuantifiable = [
                          "hour",
                          "day",
                          "minute",
                          "min",
                          "reel",
                        ].includes(unit);
                        const normalizedDiscounts = normalizeRateDiscounts(rate);
                        const discountsForRate = normalizedDiscounts;
                        const billingId = buildMixBillingMode(
                          variantCode,
                          rateCode,
                        );

                        return (
                          <div key={rate.id || billingId} className="space-y-2">
                            <RateOption
                              id={billingId}
                              label={rate.rate_type?.name || rateCode}
                              price={price}
                              unit={formatRateUnit(unit, isFixed)}
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={isQuantifiable}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel={getQuantityInputLabel(unit)}
                              discounts={discountsForRate}
                              rateUnit={unit}
                              isMultiDay={isMultiDay}
                              bookingDayCount={bookingDayCount}
                            />
                            {billingMode === billingId &&
                              unit === "reel" &&
                              discountsForRate.length > 0 && (
                                <div className="mt-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                                    Duration Discounts
                                  </span>
                                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                                    {[...discountsForRate]
                                      .sort((a, b) => a.value - b.value)
                                      .map((tier: any) => {
                                        const isApplied = quantity >= tier.value;
                                        return (
                                          <div
                                            key={
                                              tier.id ??
                                              `${tier.value}-${tier.discount_percent}`
                                            }
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setQuantity(tier.value);
                                            }}
                                            className={cn(
                                              "flex-shrink-0 border rounded-lg p-2 min-w-[70px] flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:shadow-sm",
                                              isApplied
                                                ? "bg-[#4880FF]/5 border-[#4880FF] text-[#4880FF]"
                                                : "bg-white border-zinc-200 text-black hover:border-zinc-300"
                                            )}
                                          >
                                            <span className="text-sm font-bold">
                                              {tier.discount_percent}% Off
                                            </span>
                                            <span className="font-medium uppercase text-[10px] opacity-80">
                                              {tier.value}+ Reels
                                            </span>
                                          </div>
                                        );
                                      })}
                                  </div>
                                </div>
                              )}
                          </div>
                        );
                      })}
                      {fullMoviePrice > 0 && (
                        <RateOption
                          id={buildMixBillingMode(variantCode, "movie_pkg")}
                          label="Full Movie Pkg"
                          price={fullMoviePrice}
                          unit="fixed"
                          selected={billingMode}
                          onSelect={setBillingMode}
                          showInput={false}
                        />
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
            </Accordion>
          </div>
        )}

        {hasDynamicRates &&
          !isFullSuiteServiceType(serviceType) &&
          !hasMixVariantRates &&
          (() => {
            const isOperatorIncluded = assetsDetails?.is_operator_charge_included !== false;
            const numOperators = assetsDetails?.num_of_operator ?? 0;
            const pricingOperatorRate = assetsDetails?.equipment_pricing?.find((p: any) => {
              const code = typeof p.rate_type === "object" ? p.rate_type?.code : p.rate_type;
              return code === "operator" || code === "operator_rate" || code === "operator_charges";
            })?.price;
            const operatorRate = parseFloat(
              assetsDetails?.rate_per_shift ||
              assetsDetails?.rate_per_hour ||
              assetsDetails?.rental_item?.rate_per_hour ||
              assetsDetails?.rental_item?.rate_per_shift ||
              productDetails?.details?.rate_per_hour ||
              productDetails?.details?.assets_details?.rate_per_hour ||
              productDetails?.details?.assets_details?.rental_item?.rate_per_hour ||
              pricingOperatorRate ||
              "0"
            );
            const selectedShifts = Array.isArray(operatorShift)
              ? operatorShift
              : (operatorShift ? [operatorShift] : []);
            const shiftsCount = selectedShifts.length;
            const movieRate = assetsDetails?.equipment_pricing?.find((p: any) => {
              const name = typeof p.rate_type === "object" ? p.rate_type?.name : p.rate_type;
              const code = typeof p.rate_type === "object" ? p.rate_type?.code : undefined;
              return code === "movie_package" || code === "movie_pkg" || name === "Movie Package" || name === "Complete Movie Package";
            });
            const movieDays = movieRate ? Number(movieRate.duration) : 30;
            const selectedCallsheetsCount = selectedBudgetCallsheetIds.length > 0
              ? selectedBudgetCallsheetIds.length
              : 1;
            const callSheets = billingMode === "movie_pkg" ? selectedCallsheetsCount : quantity;
            const operatorCost = callSheets * numOperators * operatorRate * shiftsCount;

            const renderOperatorSection = (currentBillingMode: string) => {
              if (serviceType !== "equipment_rental") return null;

              if (isOperatorIncluded) {
                return (
                  <div className="bg-[#e8f8f0] text-[#0f8a5f] text-[10px] font-bold px-3 py-1.5 rounded-lg border border-[#d2eedf] flex items-center gap-2 mt-2 w-full">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span>
                      Includes {numOperators} Operators ({currentBillingMode === "movie_pkg" ? "Movie Package" : "Day Rental 24hrs"}) as per Equipment
                    </span>
                  </div>
                );
              }

              return (
                <div className="pt-4 pb-2 border border-[#d0e0fc] rounded-2xl bg-white mt-4 space-y-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3 px-4">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <span className="text-xs font-bold text-[#0B3D91]">
                        Operator Charges ({numOperators} persons)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-orange-50 text-orange-700 border-orange-200">
                        Excluded
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-zinc-900 leading-none">
                        ₹{operatorRate.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-medium block mt-0.5">
                        per person /Call sheet
                      </span>
                    </div>
                  </div>

                  {/* Shift Selector Buttons */}
                  <div className="grid grid-cols-4 gap-2 px-4">
                    {[
                      { id: "regular", label: "Regular", time: "07AM - 06PM" },
                      { id: "afternoon", label: "Afternoon", time: "02PM - 10PM" },
                      { id: "night", label: "Night", time: "07PM - 02AM" },
                      { id: "early_morning", label: "Early Morning", time: "04AM - 10AM" }
                    ].map((shift) => {
                      const isSelected = Array.isArray(operatorShift)
                        ? operatorShift.includes(shift.id)
                        : operatorShift === shift.id;
                      return (
                        <button
                          key={shift.id}
                          type="button"
                          onClick={() => {
                            if (!setOperatorShift) return;
                            const current = Array.isArray(operatorShift)
                              ? operatorShift
                              : (operatorShift ? [operatorShift] : []);
                            if (current.includes(shift.id)) {
                              if (current.length > 1) {
                                setOperatorShift(current.filter((s) => s !== shift.id));
                              }
                            } else {
                              setOperatorShift([...current, shift.id]);
                            }
                          }}
                          className={cn(
                            "min-h-[52px] rounded-xl border flex flex-col items-center justify-center px-1.5 py-2 transition-all duration-200 cursor-pointer text-center",
                            isSelected
                              ? "border-[#007FFF] bg-[#007FFF]/10 text-[#007FFF] shadow-sm"
                              : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300",
                          )}
                        >
                          <span
                            className={cn(
                              "text-[11px] font-bold block leading-tight",
                              isSelected ? "text-[#007FFF]" : "text-zinc-800",
                            )}
                          >
                            {shift.label}
                          </span>
                          <span
                            className={cn(
                              "text-[9px] font-medium block mt-0.5 whitespace-nowrap",
                              isSelected ? "text-[#007FFF]/70" : "text-zinc-400",
                            )}
                          >
                            {shift.time}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="h-px bg-[#d0e0fc] mb-1.5" />

                  {/* Footer Summary of Card */}
                  <div className="flex items-center justify-between gap-3 pt-0.5 px-4">
                    <span className="text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
                      {callSheets} Call Sheet{callSheets !== 1 ? "s" : ""} ×{" "}
                      {numOperators} persons
                    </span>
                    <span className="text-lg font-black text-zinc-900 tracking-tight leading-none shrink-0">
                      ₹{operatorCost.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            };

          // Deduplicate rates by rate_type?.code, preferring the one with discounts
          const uniqueRatesMap = new Map();
          selectedServiceRate?.rates?.forEach((rate: any) => {
            const code = rate.rate_type?.code;
            if (!code) return;
            const existing = uniqueRatesMap.get(code);
            if (!existing) {
              uniqueRatesMap.set(code, rate);
            } else {
              const existingDiscounts = existing.rate_type_discount?.length || 0;
              const currentDiscounts = rate.rate_type_discount?.length || 0;
              if (currentDiscounts > existingDiscounts) {
                uniqueRatesMap.set(code, rate);
              }
            }
          });
          const uniqueRates = Array.from(uniqueRatesMap.values());
          const fullMoviePrice = parseFloat(
            selectedServiceRate?.full_movie_price || "0",
          );
          const isBulkHourlyMoviePkg = [
            "voice_dialogue",
            "dubbing",
          ].includes(serviceType);

          return (
            <>
              {uniqueRates?.map((rate: any) => {
            const rateCode = rate.rate_type?.code;
            const rateName = rate.rate_type?.name;
            const price = parseFloat(rate.price || "0");
            const unit = rate.rate_type?.unit;
            const isFixed = rate.rate_type?.is_fixed;
            const isQuantifiable = ["hour", "day", "minute", "min", "reel"].includes(
              unit,
            );
            const normalizedDiscounts = normalizeRateDiscounts(rate);
            const discountsForRate = normalizedDiscounts;

            return (
              <div key={rate.id} className="space-y-2">
                <RateOption
                  id={rateCode}
                  label={rateName}
                  price={price}
                  unit={formatRateUnit(unit, isFixed)}
                  selected={billingMode}
                  onSelect={setBillingMode}
                  showInput={isQuantifiable}
                  quantity={quantity}
                  setQuantity={setQuantity}
                  inputLabel={getQuantityInputLabel(unit)}
                  discounts={discountsForRate}
                  rateUnit={unit}
                  isMultiDay={isMultiDay}
                  bookingDayCount={bookingDayCount}
                />
                
                {/* If hourly is selected, show Requested Slot */}
                {billingMode === rateCode && unit === "hour" && (
                  <div className="ml-1 pl-4 border-l-2 border-zinc-100 my-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        Requested Slot
                      </Label>
                      <div className="flex items-center gap-2">
                        <Label
                          onClick={() => setIsMultiDay(false)}
                          className={cn(
                            "text-[10px] font-medium cursor-pointer transition-colors",
                            !isMultiDay ? "text-zinc-900" : "text-zinc-400",
                          )}
                        >
                          Single Day
                        </Label>
                        <Switch
                          id="multi-day-dynamic"
                          checked={isMultiDay}
                          onCheckedChange={setIsMultiDay}
                          className="scale-75 origin-center border-zinc-200x bg-zinc-200"
                        />
                        <Label
                          htmlFor="multi-day-dynamic"
                          className={cn(
                            "text-[10px] font-medium cursor-pointer transition-colors",
                            isMultiDay ? "text-zinc-900" : "text-zinc-400",
                          )}
                        >
                          Multi Day
                        </Label>
                      </div>
                    </div>

                    {isMultiDay ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-[10px] text-zinc-500 font-bold uppercase mb-1 block">
                              Start Date
                            </Label>
                            <DatePicker
                              value={
                                dateRange?.from
                                  ? format(dateRange.from, "yyyy-MM-dd")
                                  : ""
                              }
                              onChange={(dateStr) => {
                                const fromDate = dateStr ? new Date(dateStr + "T00:00:00") : undefined;
                                setDateRange((prev) => ({
                                  from: fromDate,
                                  to: prev?.to && fromDate && prev.to >= fromDate ? prev.to : fromDate,
                                }));
                              }}
                              minDate={format(new Date(), "yyyy-MM-dd")}
                            />
                          </div>
                          <div>
                            <Label className="text-[10px] text-zinc-500 font-bold uppercase mb-1 block">
                              End Date
                            </Label>
                            <DatePicker
                              value={
                                dateRange?.to
                                  ? format(dateRange.to, "yyyy-MM-dd")
                                  : ""
                              }
                              onChange={(dateStr) => {
                                const toDate = dateStr ? new Date(dateStr + "T00:00:00") : undefined;
                                setDateRange((prev) => ({
                                  from: prev?.from,
                                  to: toDate && prev?.from && toDate >= prev.from ? toDate : prev?.from,
                                }));
                              }}
                              minDate={
                                dateRange?.from
                                  ? format(dateRange.from, "yyyy-MM-dd")
                                  : format(new Date(), "yyyy-MM-dd")
                              }
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                              Start Time
                            </Label>
                            <TimePicker
                              value={timeSlot.start}
                              onChange={(time: string) =>
                                setTimeSlot((prev) => ({
                                  ...prev,
                                  start: time,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                              End Time
                            </Label>
                            <TimePicker
                              value={timeSlot.end}
                              onChange={(time: string) =>
                                setTimeSlot((prev) => ({
                                  ...prev,
                                  end: time,
                                }))
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2">
                          <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                            Date
                          </Label>
                          <DatePicker
                            value={
                              dateRange?.from
                                ? format(dateRange.from, "yyyy-MM-dd")
                                : ""
                            }
                            onChange={(dateStr) => {
                              const d = dateStr ? new Date(dateStr + "T00:00:00") : undefined;
                              setDateRange({ from: d, to: d });
                            }}
                            minDate={format(new Date(), "yyyy-MM-dd")}
                          />
                        </div>
                        <div>
                          <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                            Start Time
                          </Label>
                          <TimePicker
                            value={timeSlot.start}
                            onChange={(time: string) =>
                              setTimeSlot((prev) => ({
                                ...prev,
                                start: time,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                            End Time
                          </Label>
                          <TimePicker
                            value={timeSlot.end}
                            onChange={(time: string) =>
                              setTimeSlot((prev) => ({
                                ...prev,
                                end: time,
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}


                {/* Duration discounts for day shift and per reel */}
                {billingMode === rateCode &&
                  (unit === "day" || unit === "reel") &&
                  discountsForRate.length > 0 && (
                  <div className="mt-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                      Duration Discounts
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                      {[...discountsForRate]
                        .sort((a, b) => a.value - b.value)
                        .map((tier: any) => {
                          const isApplied = quantity >= tier.value;
                          return (
                            <div
                              key={tier.id ?? `${tier.value}-${tier.discount_percent}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setQuantity(tier.value);
                              }}
                              className={cn(
                                "flex-shrink-0 border rounded-lg p-2 min-w-[70px] flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:shadow-sm",
                                isApplied
                                  ? "bg-[#4880FF]/5 border-[#4880FF] text-[#4880FF]"
                                  : "bg-white border-zinc-200 text-black hover:border-zinc-300"
                              )}
                            >
                              <span className="text-sm font-bold">
                                {tier.discount_percent}% Off
                              </span>
                              <span className="font-medium uppercase text-[10px] opacity-80">
                                {tier.value}+ {unit === "reel" ? "Reels" : "Days"}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
                {billingMode === rateCode && renderOperatorSection(rateCode)}
              </div>
            );
          })}
              {fullMoviePrice > 0 && (
                <div className="space-y-2">
                  <RateOption
                    id="movie_pkg"
                    label="Full Movie Package"
                    price={fullMoviePrice}
                    unit={isBulkHourlyMoviePkg ? "/ hr (bulk)" : (serviceType === "equipment_rental" ? `fixed (${movieDays} days)` : "fixed")}
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={isBulkHourlyMoviePkg}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Bulk Hours"
                    maxDuration={selectedServiceRate?.full_movie_hour}
                  />
                  {billingMode === "movie_pkg" && renderOperatorSection("movie_pkg")}
                </div>
              )}
            </>
          );
        })()}

        {/* STATIC FALLBACK LOGIC */}
        {!hasDynamicRates && staticPricing && (
          <>
            {/* Full Suite Logic */}
            {isAudio && isFullSuiteServiceType(serviceType) && (
          <div className="space-y-2">
            <BundleOption
              label="Dubbing Suite"
              sub="Complete Package"
              price={staticPricing.dubbing_movie_pkg}
              checked={bundleItems.dubbing}
              onCheckedChange={(c: boolean) =>
                setBundleItems((prev) => ({ ...prev, dubbing: c }))
              }
            />
            <BundleOption
              label="Song Recording"
              sub="Album Package"
              price={0}
              checked={bundleItems.songs}
              onCheckedChange={(c: boolean) =>
                setBundleItems((prev) => ({ ...prev, songs: c }))
              }
            />
            <BundleOption
              label="Sound Design (SFX)"
              sub="Feature Length Package"
              price={staticPricing.sfx_movie}
              checked={bundleItems.sfx}
              onCheckedChange={(c: boolean) =>
                setBundleItems((prev) => ({ ...prev, sfx: c }))
              }
            />
            <BundleOption
              label="Mixing & Mastering"
              sub={
                (fullSuiteMixType === "5.1"
                  ? "5.1 Surround"
                  : fullSuiteMixType === "7.1"
                    ? "7.1 Surround"
                    : "Dolby Atmos") + " Package"
              }
              price={
                fullSuiteMixType === "5.1"
                  ? staticPricing.mix_51_movie
                  : fullSuiteMixType === "7.1"
                    ? staticPricing.mix_71_movie
                    : staticPricing.mix_atmos_movie
              }
              checked={bundleItems.mixing}
              onCheckedChange={(c: boolean) =>
                setBundleItems((prev) => ({ ...prev, mixing: c }))
              }
            />
            {bundleItems.mixing && fullSuiteMixOptions.length > 0 && (
              <div className="pl-9 flex gap-2 mt-1 mb-2 flex-wrap">
                {fullSuiteMixOptions.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setFullSuiteMixType(type.id as any)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all uppercase whitespace-nowrap",
                      fullSuiteMixType === type.id
                        ? "bg-[#4880FF] text-white border-[#4880FF] shadow-sm"
                        : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300 hover:text-zinc-600",
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {isAudio && serviceType === "dubbing" /* DUBBING_BLOCK */ && (
          <>
            <RateOption
              id="hourly"
              label="Hourly Rate"
              price={staticPricing.dubbing_hr}
              unit="/ hr"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Hours"
              isMultiDay={isMultiDay}
              bookingDayCount={bookingDayCount}
            />
            {billingMode === "hourly" && (
              <div className="ml-1 pl-4 border-l-2 border-zinc-100 my-2 space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                    Requested Slot
                  </Label>
                  <div className="flex items-center gap-2">
                    <Label
                      onClick={() => setIsMultiDay(false)}
                      className={cn(
                        "text-[10px] font-medium cursor-pointer transition-colors",
                        !isMultiDay ? "text-zinc-900" : "text-zinc-400",
                      )}
                    >
                      Single Day
                    </Label>
                    <Switch
                      id="multi-day-dub"
                      checked={isMultiDay}
                      onCheckedChange={setIsMultiDay}
                      className="scale-75 origin-center border-zinc-200x"
                    />
                    <Label
                      htmlFor="multi-day-dub"
                      data-dub="true"
                      className={cn(
                        "text-[10px] font-medium cursor-pointer transition-colors",
                        isMultiDay ? "text-zinc-900" : "text-zinc-400",
                      )}
                    >
                      Multi Day
                    </Label>
                  </div>
                </div>

                {isMultiDay ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-[10px] text-zinc-400 mb-1 block">
                          From
                        </Label>
                        <div className="relative">
                          <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="date"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200 dark:data-[state=unchecked]:bg-card-foreground "
                            value={
                              dateRange?.from
                                ? format(dateRange.from, "yyyy-MM-dd")
                                : ""
                            }
                            onChange={(e) =>
                              setDateRange((prev) => ({
                                ...prev,
                                from: e.target.value
                                  ? new Date(e.target.value + "T00:00:00")
                                  : undefined,
                              }))
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-[10px] text-zinc-400 mb-1 block">
                          To
                        </Label>
                        <div className="relative">
                          <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="date"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={
                              dateRange?.to
                                ? format(dateRange.to, "yyyy-MM-dd")
                                : ""
                            }
                            onChange={(e) =>
                              setDateRange((prev) => ({
                                ...prev,
                                from: prev?.from ?? undefined,
                                to: e.target.value
                                  ? new Date(e.target.value + "T00:00:00")
                                  : undefined,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 justify-between">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                        (d, i) => {
                          const isSelected = selectedDays.includes(i);
                          return (
                            <div
                              key={i}
                              onClick={() => {
                                if (isSelected)
                                  setSelectedDays(
                                    selectedDays.filter((d) => d !== i),
                                  );
                                else setSelectedDays([...selectedDays, i]);
                              }}
                              className={cn(
                                "h-6 w-8 rounded flex items-center justify-center text-[10px] font-bold border cursor-pointer transition-all",
                                isSelected
                                  ? "bg-blue-50 text-blue-600 border-blue-100"
                                  : "bg-white text-zinc-300 border-zinc-100 hover:border-zinc-300",
                              )}
                            >
                              {d}
                            </div>
                          );
                        },
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                          Start
                        </Label>
                        <div className="relative">
                          <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="time"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={timeSlot.start}
                            onChange={(e) =>
                              setTimeSlot((prev) => ({
                                ...prev,
                                start: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                          End
                        </Label>
                        <div className="relative">
                          <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="time"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={timeSlot.end}
                            onChange={(e) =>
                              setTimeSlot((prev) => ({
                                ...prev,
                                end: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        Date
                      </Label>
                      <div className="relative">
                        <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                        <Input
                          type="date"
                          className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                          value={
                            dateRange?.from
                              ? format(dateRange.from, "yyyy-MM-dd")
                              : ""
                          }
                          onChange={(e) => {
                            const d = e.target.value
                              ? new Date(e.target.value + "T00:00:00")
                              : undefined;
                            setDateRange({ from: d, to: d });
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        Start Time
                      </Label>
                      <div className="relative">
                        <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                        <Input
                          type="time"
                          className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                          value={timeSlot.start}
                          onChange={(e) =>
                            setTimeSlot((prev) => ({
                              ...prev,
                              start: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        End Time
                      </Label>
                      <div className="relative">
                        <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                        <Input
                          type="time"
                          className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                          value={timeSlot.end}
                          onChange={(e) =>
                            setTimeSlot((prev) => ({
                              ...prev,
                              end: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <RateOption
              id="daily"
              label="Day Shift (8 Hrs)"
              price={staticPricing.dubbing_day}
              unit="/ day"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Days"
            />
            <RateOption
              id="movie_pkg"
              label="Bulk Hours (Movie Pkg)"
              price={staticPricing.dubbing_bulk_hr}
              unit="/ hr (bulk)"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Bulk Hours"
              maxDuration={staticPricing?.full_movie_hour}
            />
            {billingMode === "daily" && (
              <div className="space-y-3">

                <div className="mt-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                    Duration Discounts
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {[
                      { label: "3+ Days", value: "5%", threshold: 3 },
                      { label: "5+ Days", value: "10%", threshold: 5 },
                      { label: "10+ Days", value: "15%", threshold: 10 },
                      { label: "15+ Days", value: "20%", threshold: 15 },
                      { label: "30+ Days", value: "25%", threshold: 30 },
                    ].map((tier) => {
                      const isApplied = quantity >= tier.threshold;
                      return (
                        <div
                          key={tier.label}
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuantity(tier.threshold);
                          }}
                          className={cn(
                            "flex-shrink-0 border rounded-lg p-2 min-w-[70px] flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:shadow-sm",
                            isApplied
                              ? "bg-[#4880FF]/5 border-[#4880FF] text-[#4880FF]"
                              : "bg-white border-zinc-200 text-black hover:border-zinc-300"
                          )}
                        >
                          <span className="text-sm font-bold">
                            {tier.value} Off
                          </span>
                          <span className="font-medium uppercase text-[10px] opacity-80">
                            {tier.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {isAudio && serviceType === "sfx" && (
          <>
            <RateOption
              id="per_min"
              label="Per Minute"
              price={staticPricing.sfx_min}
              unit="/ min"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Minutes"
            />
            <RateOption
              id="per_reel"
              label="Per Reel (~20 min)"
              price={staticPricing.sfx_reel}
              unit="/ reel"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Reels"
            />
            {billingMode === "per_reel" && (
              <div className="mt-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                  Duration Discounts
                </span>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {[
                    { label: "3+ Reels", value: "5%", threshold: 3 },
                    { label: "5+ Reels", value: "10%", threshold: 5 },
                    { label: "7+ Reels", value: "15%", threshold: 7 },
                    { label: "10+ Reels", value: "20%", threshold: 10 },
                  ].map((tier) => {
                    const isApplied = quantity >= tier.threshold;
                    return (
                      <div
                        key={tier.label}
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuantity(tier.threshold);
                        }}
                        className={cn(
                          "flex-shrink-0 border rounded-lg p-2 min-w-[70px] flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:shadow-sm",
                          isApplied
                            ? "bg-[#4880FF]/5 border-[#4880FF] text-[#4880FF]"
                            : "bg-white border-zinc-200 text-black hover:border-zinc-300"
                        )}
                      >
                        <span className="text-sm font-bold">
                          {tier.value} Off
                        </span>
                        <span className="font-medium uppercase text-[10px] opacity-80">
                          {tier.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <RateOption
              id="movie_pkg"
              label="Full Movie Cap"
              price={staticPricing.sfx_movie}
              unit="fixed"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={false}
              maxDuration={staticPricing?.full_movie_hour}
            />
          </>
        )}

        {isAudio && serviceType === "mixing" && (
          <Accordion
            type="single"
            collapsible
            defaultValue={
              !billingMode || billingMode.includes("mix_51")
                ? "mix_51"
                : billingMode.includes("mix_71")
                  ? "mix_71"
                  : "mix_atmos"
            }
            className="space-y-3"
          >
            {/* 5.1 Surround Section */}
            <AccordionItem
              value="mix_51"
              className="group rounded-xl border border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
            >
              <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                    5.1 Surround
                  </Label>
                  {billingMode?.includes("mix_51") && (
                    <Badge
                      variant="secondary"
                      className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                    >
                      Active
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                <div className="space-y-1">
                  <RateOption
                    id="mix_51_min"
                    label="Per Minute"
                    price={staticPricing.mix_51_min}
                    unit="/ min"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={true}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Minutes"
                  />
                  <RateOption
                    id="mix_51_reel"
                    label="Per Reel (<20min)"
                    price={staticPricing.mix_51_reel}
                    unit="/ reel"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={true}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Reels"
                  />
                  <RateOption
                    id="mix_51_movie"
                    label="Full Movie Pkg"
                    price={staticPricing.mix_51_movie}
                    unit="fixed"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={false}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 7.1 Surround Section */}
            <AccordionItem
              value="mix_71"
              className="group rounded-xl border border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
            >
              <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                    7.1 Surround
                  </Label>
                  {billingMode?.includes("mix_71") && (
                    <Badge
                      variant="secondary"
                      className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                    >
                      Active
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                <div className="space-y-1">
                  <RateOption
                    id="mix_71_min"
                    label="Per Minute"
                    price={staticPricing.mix_71_min}
                    unit="/ min"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={true}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Minutes"
                  />
                  <RateOption
                    id="mix_71_reel"
                    label="Per Reel (<20min)"
                    price={staticPricing.mix_71_reel}
                    unit="/ reel"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={true}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Reels"
                  />
                  <RateOption
                    id="mix_71_movie"
                    label="Full Movie Pkg"
                    price={staticPricing.mix_71_movie}
                    unit="fixed"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={false}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Dolby Atmos Section */}
            <AccordionItem
              value="mix_atmos"
              className="group rounded-xl border border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
            >
              <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                    Dolby Atmos
                  </Label>
                  {billingMode?.includes("mix_atmos") && (
                    <Badge
                      variant="secondary"
                      className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                    >
                      Active
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                <div className="space-y-1">
                  <RateOption
                    id="mix_atmos_min"
                    label="Per Minute"
                    price={staticPricing.mix_atmos_min}
                    unit="/ min"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={true}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Minutes"
                  />
                  <RateOption
                    id="mix_atmos_reel"
                    label="Per Reel (<20min)"
                    price={staticPricing.mix_atmos_reel}
                    unit="/ reel"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={true}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    inputLabel="Reels"
                  />
                  <RateOption
                    id="mix_atmos_movie"
                    label="Full Movie Pkg"
                    price={staticPricing.mix_atmos_movie}
                    unit="fixed"
                    selected={billingMode}
                    onSelect={setBillingMode}
                    showInput={false}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}

        {/* Post Production Logic */}
        {isPost && isFullSuiteServiceType(serviceType) && (
          <div className="space-y-2">
            <BundleOption
              label="Offline Editing"
              sub="Full Feature Edit Package"
              price={staticPricing.edit_movie}
              checked={bundleItems.editing}
              onCheckedChange={(c: boolean) =>
                setBundleItems((prev) => ({ ...prev, editing: c }))
              }
            />
            <BundleOption
              label="DI & Color Grading"
              sub="Theatrical Grade Package"
              price={staticPricing.di_movie}
              checked={bundleItems.di}
              onCheckedChange={(c: boolean) =>
                setBundleItems((prev) => ({ ...prev, di: c }))
              }
            />
          </div>
        )}

        {isPost && serviceType === "editing" && (
          <>
            <RateOption
              id="hourly"
              label="Hourly Rate"
              price={staticPricing.edit_hr}
              unit="/ hr"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Hours"
              isMultiDay={isMultiDay}
              bookingDayCount={bookingDayCount}
            />
            {billingMode === "hourly" && (
              <div className="ml-1 pl-4 border-l-2 border-zinc-100 my-2 space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                    Requested Slot
                  </Label>
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="multi-day-edit"
                      className="text-[10px] text-zinc-400 font-medium cursor-pointer"
                    >
                      Multi-day
                    </Label>
                    <Switch
                      id="multi-day-edit"
                      checked={isMultiDay}
                      onCheckedChange={setIsMultiDay}
                      className="scale-75 origin-right"
                    />
                  </div>
                </div>

                {isMultiDay ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-[10px] text-zinc-400 mb-1 block">
                          From
                        </Label>
                        <div className="relative">
                          <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="date"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={
                              dateRange?.from
                                ? format(dateRange.from, "yyyy-MM-dd")
                                : ""
                            }
                            onChange={(e) =>
                              setDateRange((prev) => ({
                                ...prev,
                                from: e.target.value
                                  ? new Date(e.target.value + "T00:00:00")
                                  : undefined,
                              }))
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-[10px] text-zinc-400 mb-1 block">
                          To
                        </Label>
                        <div className="relative">
                          <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="date"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={
                              dateRange?.to
                                ? format(dateRange.to, "yyyy-MM-dd")
                                : ""
                            }
                            onChange={(e) =>
                              setDateRange((prev) => ({
                                ...prev,
                                from: prev?.from ?? undefined,
                                to: e.target.value
                                  ? new Date(e.target.value + "T00:00:00")
                                  : undefined,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                    {/* <div className="flex gap-1 justify-between">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
                        const isSelected = selectedDays.includes(i);
                        return (
                          <div
                            key={i}
                            onClick={() => {
                              if (isSelected)
                                setSelectedDays(
                                  selectedDays.filter((d) => d !== i),
                                );
                              else setSelectedDays([...selectedDays, i]);
                            }}
                            className={cn(
                              "h-6 w-6 rounded flex items-center justify-center text-[10px] font-bold border cursor-pointer transition-all",
                              isSelected
                                ? "bg-blue-50 text-blue-600 border-blue-100"
                                : "bg-white text-zinc-300 border-zinc-100 hover:border-zinc-300",
                            )}
                          >
                            {d}
                          </div>
                        );
                      })}
                    </div> */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                          Start
                        </Label>
                        <div className="relative">
                          <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="time"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={timeSlot.start}
                            onChange={(e) =>
                              setTimeSlot((prev) => ({
                                ...prev,
                                start: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                          End
                        </Label>
                        <div className="relative">
                          <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                          <Input
                            type="time"
                            className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                            value={timeSlot.end}
                            onChange={(e) =>
                              setTimeSlot((prev) => ({
                                ...prev,
                                end: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        Date
                      </Label>
                      <div className="relative">
                        <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                        <Input
                          type="date"
                          className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                          value={
                            dateRange?.from
                              ? format(dateRange.from, "yyyy-MM-dd")
                              : ""
                          }
                          onChange={(e) => {
                            const d = e.target.value
                              ? new Date(e.target.value + "T00:00:00")
                              : undefined;
                            setDateRange({ from: d, to: d });
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        Start Time
                      </Label>
                      <div className="relative">
                        <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                        <Input
                          type="time"
                          className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                          value={timeSlot.start}
                          onChange={(e) =>
                            setTimeSlot((prev) => ({
                              ...prev,
                              start: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        End Time
                      </Label>
                      <div className="relative">
                        <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                        <Input
                          type="time"
                          className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                          value={timeSlot.end}
                          onChange={(e) =>
                            setTimeSlot((prev) => ({
                              ...prev,
                              end: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <RateOption
              id="daily"
              label="Day Shift"
              price={staticPricing.edit_day}
              unit="/ day"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Days"
            />
            {billingMode === "daily" && (
              <div className="ml-1 pl-4 border-l-2 border-zinc-100 my-2 space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                    Requested Slot
                  </Label>
                  <div className="flex items-center gap-2">
                    <Label
                      onClick={() => setIsMultiDay(false)}
                      className={cn(
                        "text-[10px] font-medium cursor-pointer transition-colors",
                        !isMultiDay ? "text-zinc-900" : "text-zinc-400",
                      )}
                    >
                      Single Day
                    </Label>
                    <Switch
                      id="multi-day-edit-daily"
                      checked={isMultiDay}
                      onCheckedChange={setIsMultiDay}
                      className="scale-75 origin-center"
                    />
                    <Label
                      htmlFor="multi-day-edit-daily"
                      className={cn(
                        "text-[10px] font-medium cursor-pointer transition-colors",
                        isMultiDay ? "text-zinc-900" : "text-zinc-400",
                      )}
                    >
                      Multi Day
                    </Label>
                  </div>
                </div>

                {isMultiDay ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase mb-1 block">
                        Start Date
                      </Label>
                      <DatePicker
                        value={
                          dateRange?.from
                            ? format(dateRange.from, "yyyy-MM-dd")
                            : ""
                        }
                        onChange={(dateStr) => {
                          const fromDate = dateStr ? new Date(dateStr + "T00:00:00") : undefined;
                          setDateRange((prev) => ({
                            from: fromDate,
                            to: prev?.to && fromDate && prev.to >= fromDate ? prev.to : fromDate,
                          }));
                        }}
                        minDate={format(new Date(), "yyyy-MM-dd")}
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase mb-1 block">
                        End Date
                      </Label>
                      <DatePicker
                        value={
                          dateRange?.to
                            ? format(dateRange.to, "yyyy-MM-dd")
                            : ""
                        }
                        onChange={(dateStr) => {
                          const toDate = dateStr ? new Date(dateStr + "T00:00:00") : undefined;
                          setDateRange((prev) => ({
                            from: prev?.from,
                            to: toDate && prev?.from && toDate >= prev.from ? toDate : prev?.from,
                          }));
                        }}
                        minDate={
                          dateRange?.from
                            ? format(dateRange.from, "yyyy-MM-dd")
                            : format(new Date(), "yyyy-MM-dd")
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                        Date
                      </Label>
                      <DatePicker
                        value={
                          dateRange?.from
                            ? format(dateRange.from, "yyyy-MM-dd")
                            : ""
                        }
                        onChange={(dateStr) => {
                          const d = dateStr ? new Date(dateStr + "T00:00:00") : undefined;
                          setDateRange({ from: d, to: d });
                        }}
                        minDate={format(new Date(), "yyyy-MM-dd")}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
            <RateOption
              id="movie_pkg"
              label="Movie Package"
              price={staticPricing.edit_movie}
              unit="fixed"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={false}
              maxDuration={staticPricing?.full_movie_hour}
            />
          </>
        )}

        {isPost && serviceType === "di" && (
          <>
            <RateOption
              id="di_min"
              label="Per Minute"
              price={staticPricing.di_min}
              unit="/ min"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Minutes"
            />
            <RateOption
              id="di_reel"
              label="Per Reel (<20min)"
              price={staticPricing.di_reel}
              unit="/ reel"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={true}
              quantity={quantity}
              setQuantity={setQuantity}
              inputLabel="Reels"
            />
            <RateOption
              id="di_movie"
              label="Full Movie Pkg"
              price={staticPricing.di_movie}
              unit="fixed"
              selected={billingMode}
              onSelect={setBillingMode}
              showInput={false}
            />
          </>
        )}
        </>)}
      </div>
    </div>
  );
};
