import React, { useState, useMemo } from "react";
import {
  Zap,
  Check,
  Info,
  Calculator,
  Droplets,
  Truck,
  Gauge,
  UserCheck,
  Fuel,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RateOption } from "./RateOptions";
import { OperatorCallsheetSection } from "./OperatorCallsheetSection";
import { useBudgetStore } from "@/store/useBudgetStore";

type GeneratorProducerBookingWidgetProps = {
  details: any;
  assetsDetails?: any;
  product: any;
  setIsBookingOpen: React.Dispatch<React.SetStateAction<boolean>>;
  financials?: any;
  addOnlineConform?: string[];
  setAddOnlineConform?: React.Dispatch<React.SetStateAction<string[]>>;
  operatorShift?: string[];
  setOperatorShift?: React.Dispatch<React.SetStateAction<string[]>>;
};

export const GeneratorProducerBookingWidget: React.FC<GeneratorProducerBookingWidgetProps> = ({
  details,
  assetsDetails: assetsDetailsProp,
  product,
  setIsBookingOpen,
  financials,
  addOnlineConform = [],
  setAddOnlineConform,
  operatorShift: operatorShiftProp,
  setOperatorShift: setOperatorShiftProp,
}) => {
  const assetsDetails =
    assetsDetailsProp ||
    details?.assets_details ||
    details?.details?.assets_details ||
    {};

  const generatorPricingList = assetsDetails.generator_pricing || [];
  const gp = Array.isArray(generatorPricingList) ? generatorPricingList[0] || {} : generatorPricingList || {};

  // Core Configuration State
  const [dieselSupply, setDieselSupply] = useState<"with_diesel" | "with_out_diesel">("with_diesel");
  const [pricingMode, setPricingMode] = useState<"daily" | "movie">("daily");
  const [shiftCount, setShiftCount] = useState<number>(1);
  const [localSelectedAddons, setLocalSelectedAddons] = useState<string[]>([]);
  // operatorShift: prefer prop from ProductDetail (triggers API repricing); fall back to local state
  const [localOperatorShift, setLocalOperatorShift] = useState<string[]>(["regular"]);
  const operatorShift = operatorShiftProp ?? localOperatorShift;
  const setOperatorShift = setOperatorShiftProp ?? setLocalOperatorShift;

  // Backend callSheets from store (name, code, from_time, to_time driven by API)
  const { callSheets, fetchCallSheets } = useBudgetStore();
  React.useEffect(() => {
    if (callSheets.length === 0) fetchCallSheets();
  }, [callSheets.length, fetchCallSheets]);

  // Estimate Calculator Accordion State
  const [isEstimateExpanded, setIsEstimateExpanded] = useState<boolean>(false);
  const [estShiftHours, setEstShiftHours] = useState<number>(8);
  const [estTravelDistance, setEstTravelDistance] = useState<number>(0);
  const [estJourneyBataKm, setEstJourneyBataKm] = useState<number>(0);
  const [estOperatorEnabled, setEstOperatorEnabled] = useState<boolean>(true);
  const [estCallSheets, setEstCallSheets] = useState<number>(1);

  const selectedAddonIds = Array.isArray(addOnlineConform) ? addOnlineConform : localSelectedAddons;

  const toggleAddon = (addonId: string) => {
    const isSelected = selectedAddonIds.includes(addonId);
    const updated = isSelected
      ? selectedAddonIds.filter((id) => id !== addonId)
      : [...selectedAddonIds, addonId];

    if (setAddOnlineConform) {
      setAddOnlineConform(updated);
    } else {
      setLocalSelectedAddons(updated);
    }
  };

  // Dynamic values from generator_pricing API
  const fuelRatePerLiter = 95; // Default fuel price per liter
  const runningChargeLiter = parseFloat(gp.running_charge || "9");
  const unitName = gp.unit || "L";
  const extraOilCharge = parseFloat(gp.extra_oil_charge || "500");
  const travelCharge = parseFloat(gp.travel_charge || "25");
  const journeyBata = parseFloat(gp.journey_bata || "120");
  const journeyBataRate = 20; // Default bata rate per extra km

  // Operator details
  const numOfOperator = assetsDetails.num_of_operator || assetsDetails.num_of_operators || 1;
  const ratePerHour = parseFloat(assetsDetails.rate_per_hour || assetsDetails.rate_per_shift || "1000");
  const hasOperatorIncluded = assetsDetails.has_operator_included ?? assetsDetails.is_operator_charge_included ?? false;

  // Clean & simple specification extraction
  const specList = useMemo(() => {
    const list: string[] = [];
    (assetsDetails.equipment_specification || []).forEach((g: any) =>
      g.items?.forEach((i: any) => i.value && list.push(i.value))
    );

    if (list.length === 0) {
      return [
        assetsDetails.enclosure_type || "Silent DG",
        assetsDetails.phase || "3-Phase",
        assetsDetails.cooling_type || "Water-Cooled",
        assetsDetails.silent_feature || "+25% Silent",
      ];
    }
    return Array.from(new Set(list));
  }, [assetsDetails]);

  // Parse equipment_pricing grouped by service_code ("with_diesel" vs "with_out_diesel")
  const rawPricing = assetsDetails.equipment_pricing || [];
  
  const activeServiceGroup = useMemo(() => {
    if (Array.isArray(rawPricing) && rawPricing.length > 0 && "service_code" in rawPricing[0]) {
      return rawPricing.find((group: any) => group.service_code === dieselSupply) || rawPricing[0];
    }
    return null;
  }, [rawPricing, dieselSupply]);

  const activeRates = useMemo(() => {
    if (activeServiceGroup?.rates) {
      return activeServiceGroup.rates;
    }
    if (Array.isArray(rawPricing)) {
      return rawPricing.filter((p: any) => {
        const code = p.rate_type?.code || p.rate_type?.service_code || "";
        if (dieselSupply === "with_diesel") {
          return code.includes("with_diesel") || !code.includes("without_diesel");
        }
        return code.includes("without_diesel") || code.includes("with_out_diesel");
      });
    }
    return [];
  }, [activeServiceGroup, rawPricing, dieselSupply]);

  const dailyRateItem = useMemo(() => {
    return activeRates.find((r: any) => {
      const code = typeof r.rate_type === "object" ? r.rate_type?.code : r.rate_type;
      const name = typeof r.rate_type === "object" ? r.rate_type?.name : r.rate_type;
      return (
        code?.includes("daily") ||
        name?.toLowerCase().includes("daily")
      );
    }) || activeRates[0];
  }, [activeRates]);

  const movieRateItem = useMemo(() => {
    return activeRates.find((r: any) => {
      const code = typeof r.rate_type === "object" ? r.rate_type?.code : r.rate_type;
      const name = typeof r.rate_type === "object" ? r.rate_type?.name : r.rate_type;
      return (
        code?.includes("movie") ||
        name?.toLowerCase().includes("movie")
      );
    });
  }, [activeRates]);

  // Duration Discounts normalized for Daily Rental
  const dailyRateDiscounts = useMemo(() => {
    if (!dailyRateItem) return [];
    const rawDiscounts =
      dailyRateItem.rate_type_discount ||
      dailyRateItem.discounts ||
      dailyRateItem.discount_tiers ||
      assetsDetails.duration_discounts ||
      [];
    if (Array.isArray(rawDiscounts) && rawDiscounts.length > 0) {
      return rawDiscounts.map((d: any, idx: number) => ({
        id: d.id || idx,
        value: d.min_days || d.value || d.days || (idx + 1) * 5,
        discount_percent: d.discount_percent || d.discount || (idx + 1) * 5,
      }));
    }
    if (assetsDetails.has_duration_discount) {
      return [
        { id: "5days", value: 5, discount_percent: 5 },
        { id: "10days", value: 10, discount_percent: 10 },
        { id: "15days", value: 15, discount_percent: 15 },
      ];
    }
    return [];
  }, [dailyRateItem, assetsDetails]);

  const dailyPrice = parseFloat(dailyRateItem?.price || "6875");
  const shiftHours = dailyRateItem?.duration || 8;
  const moviePrice = movieRateItem ? parseFloat(movieRateItem.price) : 171875;
  const movieDays = movieRateItem?.duration || 25;

  // Base Rental calculation
  const baseRental = useMemo(() => {
    if (pricingMode === "daily") {
      return dailyPrice * shiftCount;
    }
    return moviePrice;
  }, [pricingMode, dailyPrice, shiftCount, moviePrice]);

  // Operational Estimate Calculations (FOR PRODUCER REFERENCE ONLY)
  const estRunningChargePerShift = Math.round(estShiftHours * runningChargeLiter * fuelRatePerLiter);
  const estRunningChargesTotal = dieselSupply === "with_diesel"
    ? estRunningChargePerShift * (pricingMode === "daily" ? shiftCount : 1)
    : 0;

  const extraOilTotal = Math.round(extraOilCharge * (pricingMode === "daily" ? shiftCount : 1));
  const estTravelCost = Math.round(estTravelDistance * travelCharge);
  const estBataCost = Math.round(estJourneyBataKm * journeyBataRate);

  const selectedShiftsCount = operatorShift.length || 1;
  const operatorCost = ratePerHour * numOfOperator * selectedShiftsCount * shiftCount;
  const estOperatorCost = estOperatorEnabled ? ratePerHour * numOfOperator * estCallSheets : 0;

  // Total Reference Cost Breakdown Estimate
  const estBreakdownTotal = baseRental + estRunningChargesTotal + extraOilTotal + estTravelCost + estBataCost + estOperatorCost;

  // Add-ons List
  const addOnsList = assetsDetails.add_on || details?.add_on || [];
  const addOnsTotal = useMemo(() => {
    let total = 0;
    addOnsList.forEach((addon: any) => {
      if (selectedAddonIds.includes(addon.id)) {
        const p = parseFloat(addon.price || "0");
        total += addon.per_day ? p * shiftCount : p;
      }
    });
    return total;
  }, [addOnsList, selectedAddonIds, shiftCount]);

  // KVA Rating
  const kvaRating = details?.category || assetsDetails?.kva_rating || "15 kVA";
  const rawKvaNumber = kvaRating.replace(/[^0-9.]/g, "") || "15";
  const equipmentName = details?.name || `${assetsDetails.brand || "Kirloskar"} — ${rawKvaNumber} kVA`.trim();



  return (
    <div className="w-full lg:row-span-3 lg:col-start-2 lg:row-start-1 font-sans">
      <div className="bg-white rounded-3xl p-6 border border-zinc-200/90 shadow-sm sticky top-[81px] space-y-5">
        
        {/* Top Commercial Quote Header */}
        <div className="pb-3.5 border-b border-zinc-200">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-[20px] font-bold text-zinc-900 tracking-tight flex items-center gap-2">
              Commercial Quote
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                Verified
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-2 text-zinc-500">
            <Calculator className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-[12.5px] font-medium text-zinc-500">
              Customize your rental configuration
            </span>
          </div>
        </div>

        {/* ── GENERATOR CONFIGURATION SECTION WRAPPER ── */}
        <div className="rounded-2xl border border-zinc-200 p-4 bg-[#fcfcfd]/60 space-y-4 shadow-2xs">
          {/* Section Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-200/80">
            <Zap className="h-4 w-4 text-emerald-500 stroke-[2.5]" />
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
              GENERATOR CONFIGURATION
            </span>
          </div>

          {/* 1. DIESEL SUPPLY Selector */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
              Diesel Supply
            </Label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDieselSupply("with_diesel")}
                className={cn(
                  "flex flex-col items-start px-3.5 py-2.5 rounded-xl border text-left transition-all duration-200 relative select-none",
                  dieselSupply === "with_diesel"
                    ? "bg-emerald-50/50 border-emerald-500 ring-1 ring-emerald-500/20 shadow-sm"
                    : "bg-white border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-emerald-700">
                  <Fuel className="h-4 w-4 text-emerald-600" />
                  <span>With Diesel</span>
                </div>
                <span className="text-[11px] text-zinc-400 mt-0.5 font-medium">Incl. running charges</span>
              </button>

              <button
                type="button"
                onClick={() => setDieselSupply("with_out_diesel")}
                className={cn(
                  "flex flex-col items-start px-3.5 py-2.5 rounded-xl border text-left transition-all duration-200 relative select-none",
                  dieselSupply === "with_out_diesel"
                    ? "bg-emerald-50/50 border-emerald-500 ring-1 ring-emerald-500/20 shadow-sm"
                    : "bg-white border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-zinc-700">
                  <Droplets className="h-4 w-4 text-zinc-400" />
                  <span>Without Diesel</span>
                </div>
                <span className="text-[11px] text-zinc-400 mt-0.5 font-medium">Dry hire only</span>
              </button>
            </div>
          </div>

          {/* 2. SELECTED UNIT CONFIRMED CARD */}
          <div className="p-4 bg-white border border-zinc-200 rounded-2xl space-y-3 shadow-xs">
            {/* Top Row: SELECTED UNIT label & Confirmed Pill */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-zinc-400">
                SELECTED UNIT
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                Confirmed
              </span>
            </div>

            {/* Main Row: Black KVA Box + Title & Spec Pills */}
            <div className="flex items-center gap-3.5">
              {/* Black KVA Box */}
              <div className="h-16 w-20 rounded-2xl bg-[#18181b] text-white flex flex-col items-center justify-center font-black leading-none shrink-0 shadow-sm">
                <span className="text-[22px] font-black tracking-tight">{rawKvaNumber}</span>
                <span className="text-[9.5px] text-zinc-400 uppercase font-bold tracking-widest mt-0.5">KVA</span>
              </div>

              {/* Title & Dynamic Spec Pills */}
              <div className="space-y-1.5 min-w-0 flex-1">
                <h4 className="text-[15px] font-extrabold text-zinc-900 truncate tracking-tight">
                  {equipmentName}
                </h4>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {specList.map((spec, idx) => {
                    const isHighlight = spec.toLowerCase().includes("silent") || spec.startsWith("+");
                    return (
                      <span
                        key={idx}
                        className={cn(
                          "text-[8px] font-semibold px-2.5 py-0.5 rounded-full border transition-colors select-none",
                          isHighlight
                            ? "text-emerald-600 bg-emerald-50 border-emerald-200 font-bold"
                            : "text-zinc-600 bg-white border-zinc-200"
                        )}
                      >
                        {spec}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 3. SELECT RATE PLAN */}
          <div className="space-y-3 pt-1">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
              SELECT RATE PLAN ({activeRates.length || 1} rate plans)
            </Label>

            <div className="space-y-2.5">
              {/* Daily Rate Input */}
              <RateOption
                id="daily"
                label={`DAILY RATE (${equipmentName.toUpperCase()})`}
                price={dailyPrice}
                unit="/ shift"
                selected={pricingMode}
                onSelect={setPricingMode}
                showInput={true}
                quantity={shiftCount}
                setQuantity={setShiftCount}
                inputLabel="SHIFTS"
                discounts={dailyRateDiscounts}
                rateUnit="day"
              />

              {/* DURATION DISCOUNTS Section */}
              {pricingMode === "daily" && dailyRateDiscounts && dailyRateDiscounts.length > 0 && (
                <div className="bg-zinc-50/80 p-3 rounded-2xl border border-zinc-200/80 space-y-2 animate-in fade-in duration-150">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">
                    DURATION DISCOUNTS
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {(() => {
                      const activeTier = [...dailyRateDiscounts]
                        .filter((t: any, idx: number) => {
                          const minVal = t.value || t.min_days || (idx + 1) * 5;
                          return shiftCount >= minVal;
                        })
                        .sort((a: any, b: any) => {
                          const aVal = a.value || a.min_days || 0;
                          const bVal = b.value || b.min_days || 0;
                          return bVal - aVal;
                        })[0];

                      return dailyRateDiscounts.map((tier: any, idx: number) => {
                        const minVal = tier.value || tier.min_days || (idx + 1) * 5;
                        const discountPct = tier.discount_percent || tier.discount || (idx + 1) * 5;
                        const isApplied =
                          activeTier &&
                          (tier.id
                            ? tier.id === activeTier.id
                            : tier === activeTier);
                        return (
                          <div
                            key={tier.id || idx}
                            onClick={() => setShiftCount(minVal)}
                            className={cn(
                              "flex-shrink-0 border rounded-xl p-2.5 min-w-[85px] flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none",
                              isApplied
                                ? "bg-emerald-50 border-emerald-300 text-emerald-800 shadow-xs"
                                : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300"
                            )}
                          >
                            <span className="text-[12.5px] font-extrabold block">
                              {discountPct}% Off
                            </span>
                            <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400 block mt-0.5">
                              {minVal}+ DAYS
                            </span>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {/* Operator Charges (below Daily Rental when active) */}
              {pricingMode === "daily" && (
                <OperatorCallsheetSection
                  callSheets={callSheets}
                  operatorShift={operatorShift}
                  setOperatorShift={setOperatorShift}
                  numOperators={numOfOperator}
                  operatorRate={ratePerHour}
                  callSheetsCount={shiftCount}
                  billingMode="daily"
                  isOperatorIncluded={hasOperatorIncluded}
                />
              )}

              {/* Full Movie Package Input */}
              {movieRateItem && (
                <RateOption
                  id="movie"
                  label={`FULL SCHEDULE (${movieDays}+ SHIFTS)`}
                  price={moviePrice}
                  unit={`fixed (${movieDays} days)`}
                  selected={pricingMode}
                  onSelect={setPricingMode}
                  showInput={false}
                  rateUnit="movie_pkg"
                />
              )}

              {/* Operator Charges (below Full Schedule when active) */}
              {pricingMode === "movie" && (
                <OperatorCallsheetSection
                  callSheets={callSheets}
                  operatorShift={operatorShift}
                  setOperatorShift={setOperatorShift}
                  numOperators={numOfOperator}
                  operatorRate={ratePerHour}
                  callSheetsCount={movieDays}
                  billingMode="movie_pkg"
                  isOperatorIncluded={hasOperatorIncluded}
                />
              )}
            </div>
          </div>

          {/* 4. OPERATIONAL DETAILS (Golden Reference Box) */}
          <div className="space-y-2 pt-1">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
              Operational Details
            </Label>

            <div className="rounded-2xl bg-[#fffbeb] border border-[#fde68a] p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-[#92400e] font-bold text-[12px] uppercase tracking-wider border-b border-[#fef08a] pb-2">
                <Info className="h-4 w-4 text-[#d97706]" />
                <span>REFERENCE RATES</span>
              </div>

              <div className="space-y-2.5 divide-y divide-[#fef08a]/60">
                {/* Fuel Consumption */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-start gap-2.5">
                    <Fuel className="h-4 w-4 text-[#d97706] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[12.5px] font-bold text-zinc-800 block">Fuel Consumption / Hr</span>
                      <span className="text-[10.5px] text-zinc-400 font-medium">Litres per hr on full load</span>
                    </div>
                  </div>
                  <span className="text-[13.5px] font-extrabold text-[#78350f]">{runningChargeLiter} L/hr</span>
                </div>

                {/* Engine Oil Charges */}
                <div className="flex items-center justify-between pt-2.5">
                  <div className="flex items-start gap-2.5">
                    <Droplets className="h-4 w-4 text-[#d97706] shrink-0 mt-0.5" />
                    <span className="text-[12.5px] font-bold text-zinc-800">Engine Oil Charges / Day</span>
                  </div>
                  <span className="text-[13.5px] font-extrabold text-[#78350f]">₹{extraOilCharge.toLocaleString("en-IN")}/day</span>
                </div>

                {/* Travel Charges */}
                <div className="flex items-center justify-between pt-2.5">
                  <div className="flex items-start gap-2.5">
                    <Truck className="h-4 w-4 text-[#d97706] shrink-0 mt-0.5" />
                    <span className="text-[12.5px] font-bold text-zinc-800">Travel Charges / km</span>
                  </div>
                  <span className="text-[13.5px] font-extrabold text-[#78350f]">₹{travelCharge.toLocaleString("en-IN")}/km</span>
                </div>

                {/* Journey Bata */}
                <div className="flex items-center justify-between pt-2.5">
                  <div className="flex items-start gap-2.5">
                    <Gauge className="h-4 w-4 text-[#d97706] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[12.5px] font-bold text-zinc-800 block">Journey Bata</span>
                      <span className="text-[10.5px] text-zinc-400 font-medium">Applicable above {journeyBata} km</span>
                    </div>
                  </div>
                  <span className="text-[13.5px] font-extrabold text-[#78350f]">{journeyBata} km</span>
                </div>

                {/* Operator / Maintainer */}
                <div className="flex items-center justify-between pt-2.5">
                  <div className="flex items-start gap-2.5">
                    <UserCheck className="h-4 w-4 text-[#d97706] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[12.5px] font-bold text-zinc-800 block">Operator / Maintainer</span>
                      <span className="text-[10.5px] text-zinc-400 font-medium">No. of persons required per shift</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[13.5px] font-extrabold text-[#78350f] block">{numOfOperator} {numOfOperator === 1 ? "person" : "persons"}</span>
                    <span className="text-[11px] font-bold text-[#b45309]">₹{ratePerHour.toLocaleString("en-IN")}/call sheet</span>
                  </div>
                </div>
              </div>

              <p className="text-[10.5px] text-[#b45309] italic pt-1 text-center font-medium">
                *Rates are approximate — may vary by location, season & capacity
              </p>
            </div>
          </div>

          {/* 5. ESTIMATE CALCULATOR (approx.) Card (Matching Image 1, 2, 3, 4, 5) */}
          <div className="rounded-2xl border border-zinc-200 bg-white transition-all duration-200 overflow-hidden">
            {/* Header */}
            <button
              type="button"
              onClick={() => setIsEstimateExpanded(!isEstimateExpanded)}
              className={cn(
                "w-full flex items-center justify-between text-left select-none px-5 py-3 hover:bg-zinc-50",
                isEstimateExpanded && "border-b border-zinc-200"
              )}
            >
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-zinc-400" />
                <span className="text-[12px] font-black uppercase tracking-wider text-zinc-700">
                  ESTIMATE CALCULATOR
                </span>
                <span className="text-[11px] font-medium text-zinc-400 lowercase">
                  (approx.)
                </span>
              </div>
              {isEstimateExpanded ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {/* Accordion Body */}
            {isEstimateExpanded && (
              <div className="space-y-4 px-5 py-3">
                {/* Field 1: Shift Hours / Day */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-zinc-400 shrink-0 mt-1" />
                    <div>
                      <span className="text-[13.5px] font-bold text-zinc-800 block leading-snug">Shift Hours / Day</span>
                      <span className="text-[10px] font-medium text-zinc-400">
                        ~{runningChargeLiter}L × ₹{fuelRatePerLiter}/hr = <span className="font-bold text-emerald-600">₹{estRunningChargePerShift.toLocaleString("en-IN")}</span>/shift
                      </span>
                    </div>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={estShiftHours}
                    onChange={(e) => setEstShiftHours(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 h-10 text-[14px] font-extrabold text-center bg-zinc-100 border border-zinc-200/80 rounded-xl outline-none focus:border-zinc-900 focus:bg-white text-zinc-800 shrink-0"
                  />
                </div>

                {/* Field 2: Travel Distance (km) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Truck className="h-4 w-4 text-zinc-400 shrink-0 mt-1" />
                    <div>
                      <span className="text-[13.5px] font-bold text-zinc-800 block leading-snug">Travel Distance (km)</span>
                      <span className="text-[11px] font-medium text-zinc-400">
                        ₹{travelCharge}/km = <span className="font-bold text-emerald-600">₹{estTravelCost.toLocaleString("en-IN")}</span>
                      </span>
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={estTravelDistance}
                    onChange={(e) => setEstTravelDistance(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-20 h-10 text-[14px] font-extrabold text-center bg-zinc-100 border border-zinc-200/80 rounded-xl outline-none focus:border-zinc-900 focus:bg-white text-zinc-800 shrink-0"
                  />
                </div>

                {/* Field 3: Journey Bata (extra km) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-zinc-400 shrink-0 mt-1" />
                    <div>
                      <span className="text-[13.5px] font-bold text-zinc-800 block leading-snug">Journey Bata (extra km)</span>
                      <span className="text-[11px] font-medium text-zinc-400">
                        ₹{journeyBataRate}/km = <span className="font-bold text-emerald-600">₹{estBataCost.toLocaleString("en-IN")}</span>
                      </span>
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={estJourneyBataKm}
                    onChange={(e) => setEstJourneyBataKm(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-20 h-10 text-[14px] font-extrabold text-center bg-zinc-100 border border-zinc-200/80 rounded-xl outline-none focus:border-zinc-900 focus:bg-white text-zinc-800 shrink-0"
                  />
                </div>

                {/* Field 4: Operator / Maintainer */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <User className="h-4 w-4 text-zinc-400 shrink-0 mt-1" />
                      <div>
                        <span className="text-[13.5px] font-bold text-zinc-800 block leading-snug">Operator / Maintainer</span>
                        {estOperatorEnabled && (
                          <span className="text-[11px] font-medium text-zinc-400">
                            ₹{ratePerHour}/call sheet = <span className="font-bold text-emerald-600">₹{estOperatorCost.toLocaleString("en-IN")}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <Switch
                      checked={estOperatorEnabled}
                      onCheckedChange={setEstOperatorEnabled}
                      className="data-[state=checked]:bg-zinc-900 data-[state=unchecked]:bg-zinc-200"
                    />
                  </div>

                  {estOperatorEnabled && (
                    <div className="flex items-center justify-between pl-7">
                      <span className="text-[12.5px] font-medium text-zinc-500">No. of Call Sheets</span>
                      <input
                        type="number"
                        min={1}
                        value={estCallSheets}
                        onChange={(e) => setEstCallSheets(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 h-9 text-[13px] font-extrabold text-center bg-zinc-100 border border-zinc-200/80 rounded-xl outline-none focus:border-zinc-900 focus:bg-white text-zinc-800 shrink-0"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 6. COST BREAKDOWN Standalone Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 space-y-3.5">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-zinc-400" />
              <span className="text-[12px] font-black uppercase tracking-wider text-zinc-700">
                COST BREAKDOWN
              </span>
            </div>

            <div className="space-y-2.5 text-[12.5px]">
              {/* Base Rental */}
              <div className="flex justify-between items-start gap-3">
                <span className="text-zinc-500 font-medium leading-relaxed max-w-[220px]">
                  Base Rental ({shiftCount} shifts • {equipmentName})
                </span>
                <span className="font-extrabold text-zinc-900 text-sm shrink-0">
                  ₹{baseRental.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Running Charges */}
              {dieselSupply === "with_diesel" && (
                <div className="flex justify-between items-center gap-3">
                  <span className="text-zinc-500 font-medium">
                    Running Charges ({estShiftHours}hr × {runningChargeLiter}L × ₹{fuelRatePerLiter})
                  </span>
                  <span className="font-extrabold text-zinc-900 text-sm shrink-0">
                    ₹{estRunningChargesTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {/* Extra Oil Charges */}
              <div className="flex justify-between items-center gap-3">
                <span className="text-zinc-500 font-medium">Extra Oil Charges</span>
                <span className="font-extrabold text-zinc-900 text-sm shrink-0">
                  ₹{extraOilTotal.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Travel Charges */}
              {estTravelCost > 0 && (
                <div className="flex justify-between items-center gap-3">
                  <span className="text-zinc-500 font-medium">
                    Travel Charges ({estTravelDistance} km)
                  </span>
                  <span className="font-extrabold text-zinc-900 text-sm shrink-0">
                    ₹{estTravelCost.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {/* Journey Bata */}
              {estBataCost > 0 && (
                <div className="flex justify-between items-center gap-3">
                  <span className="text-zinc-500 font-medium">
                    Journey Bata ({estJourneyBataKm} extra km)
                  </span>
                  <span className="font-extrabold text-zinc-900 text-sm shrink-0">
                    ₹{estBataCost.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {/* Worker / Operator */}
              <div className="flex justify-between items-center gap-3">
                <span className="text-zinc-500 font-medium">
                  Worker ({estOperatorEnabled ? estCallSheets : selectedShiftsCount} call sheets)
                </span>
                <span className="font-extrabold text-zinc-900 text-sm shrink-0">
                  ₹{(estOperatorEnabled ? estOperatorCost : operatorCost).toLocaleString("en-IN")}
                </span>
              </div>

              {/* Dashed Border Separator */}
              <div className="border-t border-dashed border-zinc-200 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-extrabold text-zinc-900">
                    Estimated Total
                  </span>
                  <span className="text-[17px] font-extrabold text-emerald-600">
                    ₹{estBreakdownTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <span className="text-[9px] font-extrabold text-red-600 uppercase tracking-wider block">
                  THIS ESTIMATE COST YOU PAY AT SHOOTING DAY
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── PERSONNEL & ADD-ONS SECTION (Outside Generator Configuration) ── */}
        {addOnsList && addOnsList.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
              PERSONNEL & ADD-ONS
            </Label>
            <div className="space-y-2">
              {addOnsList.map((addon: any) => {
                const isSelected = selectedAddonIds.includes(addon.id);
                const p = parseFloat(addon.price || "0");
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={cn(
                      "flex items-center justify-between w-full p-3.5 rounded-2xl border text-left transition-all duration-200 select-none",
                      isSelected
                        ? "bg-white border-zinc-900 shadow-sm ring-1 ring-zinc-900"
                        : "bg-zinc-50/60 border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-4.5 w-4.5 rounded-md border flex items-center justify-center transition-all",
                        isSelected ? "bg-zinc-900 border-zinc-900 text-white" : "border-zinc-300 bg-white"
                      )}>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <span className="text-[13px] font-bold text-zinc-800">{addon.name}</span>
                    </div>
                    <span className="text-[13px] font-extrabold text-zinc-900">+₹{p.toLocaleString("en-IN")}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── FINANCIALS & SUMMARY SECTION ── */}
        {(() => {
          const displayBaseCost =
            financials?.baseCost && financials.baseCost > 0
              ? financials.baseCost
              : baseRental;

          const displayAddOnsPrice =
            financials?.additionalCost !== undefined && financials.additionalCost > 0
              ? financials.additionalCost
              : addOnsTotal;

          const displaySubTotal = displayBaseCost + displayAddOnsPrice;

          const displayPlatformFee =
            financials?.platformFee !== undefined
              ? financials.platformFee
              : (details?.platform_fee ?? 10);

          const displayTaxRate =
            financials?.taxRate !== undefined
              ? financials.taxRate
              : (details?.tax ?? 18);

          const displayGst =
            financials?.gst !== undefined && financials.gst > 0
              ? financials.gst
              : Math.round((displaySubTotal + displayPlatformFee) * (displayTaxRate / 100));

          const displayTotal =
            financials?.grossTotal !== undefined && financials.grossTotal > 0
              ? financials.grossTotal
              : displaySubTotal + displayPlatformFee + displayGst;

          return (
            <div className="pt-1 space-y-3.5">
              {/* PRICE BREAKDOWN Card */}
              <div className="bg-zinc-50/80 border border-zinc-200/80 rounded-2xl p-4 space-y-3">
                <span className="text-[10px] font-black text-zinc-900 uppercase tracking-widest block">
                  PRICE BREAKDOWN
                </span>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center text-zinc-500 font-medium">
                    <span>Base Cost</span>
                    <span className="font-bold text-zinc-900">₹{displayBaseCost.toLocaleString("en-IN")}</span>
                  </div>
                  {displayAddOnsPrice > 0 && (
                    <div className="flex justify-between items-center text-zinc-500 font-medium">
                      <span>Add-ons</span>
                      <span className="font-bold text-zinc-900">₹{displayAddOnsPrice.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-zinc-500 font-medium">
                    <span>Platform Fee</span>
                    <span className="font-bold text-zinc-900">₹{displayPlatformFee.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between items-center text-zinc-500 font-medium">
                    <span>GST ({displayTaxRate}%)</span>
                    <span className="font-bold text-zinc-900">₹{displayGst.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* ESTIMATED TOTAL Card */}
              <div className="bg-white border border-zinc-200/90 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-zinc-900 uppercase tracking-widest block">
                    ESTIMATED TOTAL
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/80 text-[10.5px] font-bold">
                    <Check className="h-3 w-3 stroke-[3]" /> All Inclusive
                  </span>
                </div>
                <span className="text-[28px] font-black text-zinc-900 tracking-tight leading-none">
                  ₹{displayTotal.toLocaleString("en-IN")}
                </span>
              </div>

              {/* BUTTONS: ADD TO BUDGET & BOOK NOW */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  className="h-12 rounded-xl border border-zinc-200/90 bg-white text-zinc-800 font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-zinc-50 transition-all shadow-sm active:scale-[0.99]"
                >
                  <Calculator className="h-4 w-4 text-zinc-500" />
                  <span>ADD TO BUDGET</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsBookingOpen(true)}
                  className="h-12 rounded-xl bg-[#4880FF] hover:bg-[#4880FF]/90 text-white font-bold text-[13px] flex items-center justify-center gap-2 shadow transition-all active:scale-[0.99]"
                >
                  <span>BOOK NOW</span>
                </button>
              </div>

              {/* REQUEST CUSTOM PACKAGE FOOTER */}
              <div className="p-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-zinc-500">
                <span>Need a custom package?</span>
                <span className="text-[#4880FF] font-bold hover:underline cursor-pointer">Request Quote</span>
              </div>
            </div>
          );
        })()}

      </div>
    </div>
  );
};
