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
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

type GeneratorProducerBookingWidgetProps = {
  details: any;
  assetsDetails?: any;
  product: any;
  setIsBookingOpen: React.Dispatch<React.SetStateAction<boolean>>;
  financials?: any;
  addOnlineConform?: string[];
  setAddOnlineConform?: React.Dispatch<React.SetStateAction<string[]>>;
};

export const GeneratorProducerBookingWidget: React.FC<GeneratorProducerBookingWidgetProps> = ({
  details,
  assetsDetails: assetsDetailsProp,
  product,
  setIsBookingOpen,
  financials,
  addOnlineConform = [],
  setAddOnlineConform,
}) => {
  const assetsDetails =
    assetsDetailsProp ||
    details?.assets_details ||
    details?.details?.assets_details ||
    {};

  const generatorPricingList = assetsDetails.generator_pricing || [];
  const gp = Array.isArray(generatorPricingList) ? generatorPricingList[0] || {} : generatorPricingList || {};

  // State
  const [dieselSupply, setDieselSupply] = useState<"with_diesel" | "with_out_diesel">("with_diesel");
  const [pricingMode, setPricingMode] = useState<"daily" | "movie">("daily");
  const [shiftCount, setShiftCount] = useState<number>(1);
  const [applyTDS, setApplyTDS] = useState<boolean>(false);
  const [localSelectedAddons, setLocalSelectedAddons] = useState<string[]>([]);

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
  const runningChargeLiter = parseFloat(gp.running_charge || "5");
  const unitName = gp.unit || "liter";
  const extraOilCharge = parseFloat(gp.extra_oil_charge || "500");
  const travelCharge = parseFloat(gp.travel_charge || "150");
  const journeyBata = parseFloat(gp.journey_bata || "15");

  // Operator details
  const numOfOperator = assetsDetails.num_of_operator || 1;
  const ratePerHour = parseFloat(assetsDetails.rate_per_hour || "250");
  const hasOperatorIncluded = assetsDetails.has_operator_included ?? assetsDetails.is_operator_charge_included ?? false;

  // Equipment specs extraction
  const specItems: { spec_type: string; value: string }[] = [];
  (assetsDetails.equipment_specification || []).forEach((group: any) => {
    (group.items || []).forEach((item: any) => {
      if (item.spec_type && item.value) {
        specItems.push({ spec_type: item.spec_type, value: item.value });
      }
    });
  });

  const enclosureType = specItems.find((s) => s.spec_type.toLowerCase().includes("enclosure"))?.value || "Silent DG Set";
  const phaseType = specItems.find((s) => s.spec_type.toLowerCase().includes("phase"))?.value || "Single Phase";
  const engineType = specItems.find((s) => s.spec_type.toLowerCase().includes("engine"))?.value || "Air-Cooled";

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
    // Fallback if rates is a flat array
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

  const dailyPrice = parseFloat(dailyRateItem?.price || "500");
  const shiftHours = dailyRateItem?.duration || 8;
  const moviePrice = movieRateItem ? parseFloat(movieRateItem.price) : 18000;
  const movieDays = movieRateItem?.duration || 30;

  // Financial Calculations
  const baseRental = useMemo(() => {
    if (pricingMode === "daily") {
      return dailyPrice * shiftCount;
    }
    return moviePrice;
  }, [pricingMode, dailyPrice, shiftCount, moviePrice]);

  // Running charges: (shiftHours × runningChargeLiter × fuelRatePerLiter) per shift
  const runningChargesTotal = useMemo(() => {
    if (dieselSupply === "with_diesel") {
      return Math.round(shiftHours * runningChargeLiter * fuelRatePerLiter * (pricingMode === "daily" ? shiftCount : 1));
    }
    return 0;
  }, [dieselSupply, shiftHours, runningChargeLiter, fuelRatePerLiter, pricingMode, shiftCount]);

  const extraOilTotal = useMemo(() => {
    return Math.round(extraOilCharge * (pricingMode === "daily" ? shiftCount : 1));
  }, [extraOilCharge, pricingMode, shiftCount]);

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

  const subTotal = baseRental + runningChargesTotal + extraOilTotal + addOnsTotal;
  const platformFee = financials?.platformFee !== undefined ? financials.platformFee : (details?.platform_fee ?? 0);
  const taxRate = financials?.taxRate !== undefined ? financials.taxRate : (details?.tax ?? 18);
  const gst = Math.round((subTotal + platformFee) * (taxRate / 100));
  const grossTotal = subTotal + platformFee + gst;
  const tds = applyTDS ? Math.round(subTotal * 0.1) : 0;
  const netPayable = grossTotal - tds;
  const advancePayable = Math.ceil(netPayable * 0.3);

  // KVA Rating
  const kvaRating = details?.category || assetsDetails?.kva_rating || "15 kVA";
  const equipmentName = details?.name || `${assetsDetails.brand || "Kirloskar"} ${assetsDetails.model || ""}`.trim();

  return (
    <div className="w-full lg:row-span-3 lg:col-start-2 lg:row-start-1 font-sans">
      <div className="bg-white rounded-3xl p-6 border border-zinc-150 shadow-sm sticky top-[81px] space-y-6">
        
        {/* Top Header */}
        <div className="pb-4 border-b border-zinc-200">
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

        {/* Card 1: GENERATOR CONFIGURATION */}
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/40 p-4 space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-zinc-200/60">
            <Zap className="h-4 w-4 text-emerald-500" />
            <span className="text-[11px] font-black uppercase tracking-widest text-zinc-700">
              Generator Configuration
            </span>
          </div>

          {/* DIESEL SUPPLY Selector */}
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Diesel Supply
            </Label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDieselSupply("with_diesel")}
                className={cn(
                  "flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 relative select-none",
                  dieselSupply === "with_diesel"
                    ? "bg-emerald-50/40 border-emerald-500 ring-1 ring-emerald-500/20 shadow-sm"
                    : "bg-white border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className="flex items-center gap-2 text-[13px] font-bold text-zinc-900">
                  <Fuel className={cn("h-4 w-4", dieselSupply === "with_diesel" ? "text-emerald-600" : "text-zinc-400")} />
                  <span>With Diesel</span>
                </div>
                <span className="text-[11px] text-zinc-400 mt-0.5 font-medium">Incl. running charges</span>
                {dieselSupply === "with_diesel" && (
                  <div className="absolute top-2.5 right-2.5 h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center">
                    <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setDieselSupply("with_out_diesel")}
                className={cn(
                  "flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 relative select-none",
                  dieselSupply === "with_out_diesel"
                    ? "bg-emerald-50/40 border-emerald-500 ring-1 ring-emerald-500/20 shadow-sm"
                    : "bg-white border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className="flex items-center gap-2 text-[13px] font-bold text-zinc-900">
                  <Droplets className={cn("h-4 w-4", dieselSupply === "with_out_diesel" ? "text-emerald-600" : "text-zinc-400")} />
                  <span>Without Diesel</span>
                </div>
                <span className="text-[11px] text-zinc-400 mt-0.5 font-medium">Dry hire only</span>
                {dieselSupply === "with_out_diesel" && (
                  <div className="absolute top-2.5 right-2.5 h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center">
                    <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* AGENCY INVENTORY / CURRENT UNIT */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Agency Inventory
              </Label>
              <span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full border border-zinc-200/60">
                1 Unit Available
              </span>
            </div>

            <div className="p-3.5 bg-white border border-emerald-500/80 rounded-2xl shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-12 rounded-xl bg-zinc-900 text-white flex flex-col items-center justify-center font-bold leading-none shrink-0">
                    <span className="text-[13px]">{kvaRating.replace(/[^0-9.]/g, "") || "15"}</span>
                    <span className="text-[9px] text-zinc-400 uppercase font-medium">kVA</span>
                  </div>
                  <div>
                    <h4 className="text-[13px] font-bold text-zinc-900 leading-tight">{equipmentName}</h4>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="text-[9.5px] font-extrabold uppercase px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
                        {enclosureType.includes("Silent") ? "SILENT" : "STANDARD"}
                      </span>
                      <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 bg-zinc-100 text-zinc-600 rounded">
                        {phaseType.includes("Single") ? "1-PH" : "3-PH"}
                      </span>
                      <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 bg-zinc-100 text-zinc-600 rounded">
                        {engineType.includes("Air") ? "AIR" : "WATER"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="h-5 w-5 rounded-full border-2 border-emerald-500 bg-emerald-500 flex items-center justify-center shrink-0">
                  <div className="h-2 w-2 rounded-full bg-white" />
                </div>
              </div>
            </div>

            {/* SELECTED UNIT CONFIRMED CARD */}
            <div className="p-3.5 bg-emerald-50/30 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-11 rounded-xl bg-zinc-900 text-white flex flex-col items-center justify-center font-bold leading-none shrink-0">
                  <span className="text-[12px]">{kvaRating.replace(/[^0-9.]/g, "") || "15"}</span>
                  <span className="text-[8.5px] text-zinc-400 uppercase font-medium">kVA</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h5 className="text-[12.5px] font-bold text-zinc-900 truncate">{equipmentName}</h5>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                    <span className="text-[9px] font-semibold text-zinc-500">{enclosureType}</span>
                    <span className="text-zinc-300">•</span>
                    <span className="text-[9px] font-semibold text-zinc-500">{phaseType}</span>
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-300/60 shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
                Confirmed
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: OPERATIONAL DETAILS (Golden Reference Box) */}
        <div className="rounded-2xl bg-amber-50/50 border border-amber-200/80 p-4 space-y-3.5">
          <div className="flex items-center gap-1.5 text-amber-900 font-bold text-[11px] uppercase tracking-wider">
            <Info className="h-4 w-4 text-amber-600" />
            <span>Reference Rates</span>
          </div>

          <div className="space-y-2.5 divide-y divide-amber-200/40">
            {/* Fuel Consumption */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-start gap-2">
                <Fuel className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[12px] font-bold text-zinc-800 block">Fuel Consumption / Hr</span>
                  <span className="text-[10px] text-zinc-400 font-medium">Litres per hr on full load</span>
                </div>
              </div>
              <span className="text-[13px] font-extrabold text-amber-900">{runningChargeLiter} {unitName}/hr</span>
            </div>

            {/* Engine Oil Charges */}
            <div className="flex items-center justify-between pt-2.5">
              <div className="flex items-start gap-2">
                <Droplets className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-[12px] font-bold text-zinc-800">Engine Oil Charges / Day</span>
              </div>
              <span className="text-[13px] font-extrabold text-amber-900">₹{extraOilCharge.toLocaleString("en-IN")}/day</span>
            </div>

            {/* Travel Charges */}
            <div className="flex items-center justify-between pt-2.5">
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-[12px] font-bold text-zinc-800">Travel Charges / km</span>
              </div>
              <span className="text-[13px] font-extrabold text-amber-900">₹{travelCharge.toLocaleString("en-IN")}/km</span>
            </div>

            {/* Journey Bata */}
            <div className="flex items-center justify-between pt-2.5">
              <div className="flex items-start gap-2">
                <Gauge className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[12px] font-bold text-zinc-800 block">Journey Bata</span>
                  <span className="text-[10px] text-zinc-400 font-medium">Applicable above {journeyBata} km</span>
                </div>
              </div>
              <span className="text-[13px] font-extrabold text-amber-900">{journeyBata} km</span>
            </div>

            {/* Operator / Maintainer */}
            <div className="flex items-center justify-between pt-2.5">
              <div className="flex items-start gap-2">
                <UserCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[12px] font-bold text-zinc-800 block">Operator / Maintainer</span>
                  <span className="text-[10px] text-zinc-400 font-medium">No. of persons required per shift</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[13px] font-extrabold text-amber-900 block">{numOfOperator} {numOfOperator === 1 ? "person" : "persons"}</span>
                <span className="text-[10.5px] font-bold text-amber-700">₹{ratePerHour.toLocaleString("en-IN")}/call sheet</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-amber-700/80 italic pt-1 text-center">
            *Rates are approximate — may vary by location, season & capacity
          </p>
        </div>

        {/* Card 3: ESTIMATE CALCULATOR */}
        <div className="space-y-3.5">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Estimate Calculator <span className="text-zinc-300 font-normal">(approx.)</span>
          </Label>

          {/* Rate Tier Selector */}
          <div className="space-y-2.5">
            {/* Daily Rate Option */}
            <div
              onClick={() => setPricingMode("daily")}
              className={cn(
                "p-4 rounded-2xl border cursor-pointer select-none transition-all duration-200 relative",
                pricingMode === "daily"
                  ? "bg-white border-zinc-900 ring-1 ring-zinc-900 shadow-sm"
                  : "bg-zinc-50/60 border-zinc-200 hover:border-zinc-300"
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                    Daily Rate ({equipmentName})
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-[20px] font-extrabold text-zinc-900">
                      ₹{dailyPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[12px] font-medium text-zinc-400">/ shift</span>
                  </div>
                </div>

                {pricingMode === "daily" && (
                  <div className="flex items-center gap-2 bg-zinc-100 p-1 rounded-xl border border-zinc-200/80">
                    <input
                      type="number"
                      min={1}
                      value={shiftCount}
                      onChange={(e) => setShiftCount(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 h-8 text-[13px] font-extrabold text-center bg-white border border-zinc-300 rounded-lg shadow-inner outline-none focus:border-zinc-900"
                    />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 pr-1.5">
                      Shifts
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Movie Package Option */}
            {movieRateItem && (
              <div
                onClick={() => setPricingMode("movie")}
                className={cn(
                  "p-4 rounded-2xl border cursor-pointer select-none transition-all duration-200 relative",
                  pricingMode === "movie"
                    ? "bg-white border-zinc-900 ring-1 ring-zinc-900 shadow-sm"
                    : "bg-zinc-50/60 border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                      Full Schedule ({movieDays}+ Shifts)
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span className="text-[20px] font-extrabold text-zinc-900">
                        ₹{moviePrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        fixed
                      </span>
                    </div>
                  </div>
                  {pricingMode === "movie" && (
                    <div className="h-5 w-5 rounded-full bg-zinc-900 flex items-center justify-center">
                      <Check className="h-3 w-3 text-white stroke-[3]" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* COST BREAKDOWN BOX */}
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-zinc-500 pb-1 border-b border-zinc-200/60">
              <Calculator className="h-3.5 w-3.5 text-zinc-400" />
              <span>Cost Breakdown</span>
            </div>

            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between text-zinc-600 font-medium">
                <span>
                  Base Rental ({pricingMode === "daily" ? `${shiftCount} ${shiftCount === 1 ? "shift" : "shifts"}` : `${movieDays} days`})
                </span>
                <span className="font-bold text-zinc-800">₹{baseRental.toLocaleString("en-IN")}</span>
              </div>

              {dieselSupply === "with_diesel" && runningChargesTotal > 0 && (
                <div className="flex justify-between text-zinc-600 font-medium">
                  <span>Running Charges ({shiftHours}hr × {runningChargeLiter}L × ₹{fuelRatePerLiter})</span>
                  <span className="font-bold text-zinc-800">₹{runningChargesTotal.toLocaleString("en-IN")}</span>
                </div>
              )}

              {extraOilTotal > 0 && (
                <div className="flex justify-between text-zinc-600 font-medium">
                  <span>Extra Oil Charges</span>
                  <span className="font-bold text-zinc-800">₹{extraOilTotal.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="pt-2 border-t border-zinc-200/80 flex justify-between items-center font-bold">
                <span className="text-[12.5px] text-zinc-900">Estimated Total</span>
                <span className="text-[15px] text-emerald-600 font-extrabold">
                  ₹{(baseRental + runningChargesTotal + extraOilTotal).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: PERSONNEL & ADD-ONS */}
        {addOnsList && addOnsList.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Personnel & Add-ons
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
                      "flex items-center justify-between w-full p-3.5 rounded-xl border text-left transition-all duration-200",
                      isSelected
                        ? "bg-white border-zinc-900 shadow-sm"
                        : "bg-zinc-50/60 border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-4.5 w-4.5 rounded border flex items-center justify-center transition-all",
                        isSelected ? "bg-zinc-900 border-zinc-900 text-white" : "border-zinc-300 bg-white"
                      )}>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <span className="text-[12.5px] font-bold text-zinc-800">{addon.name}</span>
                    </div>
                    <span className="text-[13px] font-extrabold text-zinc-900">+₹{p.toLocaleString("en-IN")}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Summary Section matching original design */}
        {(() => {
          const topBreakdownEstimate = baseRental + runningChargesTotal + extraOilTotal;
          
          const displayBaseCost =
            financials?.baseCost && financials.baseCost > 0
              ? financials.baseCost
              : topBreakdownEstimate;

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
            <div className="pt-2 space-y-3.5">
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
