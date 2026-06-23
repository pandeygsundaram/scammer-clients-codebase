import type { RentalListingCategory } from "../api";
import { addDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { findServiceRate } from "@/lib/rental/serviceRates";
import {
  findMixVariantEntry,
  parseMixBillingMode,
} from "@/lib/rental/mixMastering";

/** UI tab id → producer rental-listing `category` query param */
export const UI_CATEGORY_TO_API: Record<string, RentalListingCategory> = {
  Studio: "studio",
  Equipment: "equipment",
  "Production Vehicle": "vehicle",
  Location: "locations",
  Props: "props",
  Costume: "costumes",
};

/** API category code → UI tab / grouping label */
export const API_CODE_TO_UI_TYPE: Record<string, string> = {
  studio: "Studio",
  equipment: "Equipment",
  vehicle: "Production Vehicle",
  locations: "Location",
  props: "Props",
  costumes: "Costume",
};

export function resolveListingCategory(item: {
  category?: { code?: string; name?: string } | string;
}): {
  categoryCode: string;
  type: string;
  subType: string;
  categoryName?: string;
} {
  const raw = item.category;
  const categoryCode = (
    typeof raw === "string" ? raw : (raw?.code ?? "")
  ).toLowerCase();
  const categoryName = typeof raw === "string" ? raw : (raw?.name ?? "");
  const nameLower = categoryName.toLowerCase();

  const type =
    API_CODE_TO_UI_TYPE[categoryCode] ||
    (nameLower.includes("studio") ? "Studio" : "") ||
    (nameLower.includes("equipment") ? "Equipment" : "") ||
    (nameLower.includes("vehicle") ? "Production Vehicle" : "") ||
    (nameLower.includes("location") ? "Location" : "") ||
    (nameLower.includes("prop") ? "Props" : "") ||
    (nameLower.includes("costume") ? "Costume" : "") ||
    categoryName.split(" ").slice(-1)[0] ||
    "Studio";

  const subType = categoryName.split(" ")[0] || "General";

  return {
    categoryCode,
    type,
    subType,
    categoryName: categoryName || undefined,
  };
}

/** Whether a listing belongs to a category sub-tab (Audio/Video, Camera, etc.). */
export function matchesListingSubCategory(
  listing: { type: string; subType: string; category?: string },
  category: string,
  sub: string,
): boolean {
  if (category === "Equipment") {
    if (sub === "Generator") {
      return (
        listing.subType === "Generator" &&
        (listing.type === "Equipment" || listing.type === "Production Vehicle")
      );
    }
    if (listing.type !== "Equipment") return false;
    if (sub === "Camera") return listing.subType === "Camera";
    if (sub === "Lenses")
      return listing.subType === "Lens" || listing.subType === "Lenses";
    if (sub === "Lighting & Grip")
      return listing.subType === "Grip" || listing.subType === "Lighting";
    if (sub === "Stabilizers & Movement")
      return [
        "Shoulder Rig",
        "Gimbal",
        "Steadicam",
        "Slider",
        "Dolly",
        "Crane",
        "Vehicle Mount",
      ].includes(listing.subType);
    if (sub === "Audio")
      return listing.subType === "Recording" || listing.subType === "Audio";
    if (sub === "Drones & Aerial") return listing.subType === "Drone";
    return false;
  }

  if (category === "Production Vehicle") {
    if (listing.type !== "Production Vehicle") return false;
    if (sub === "Vanity Vans & Caravans")
      return (
        listing.subType === "Vanity & Caravans" ||
        listing.subType === "Vanity Van" ||
        listing.subType === "Caravan"
      );
    if (sub === "SUV Cars")
      return (
        listing.subType === "SUV" ||
        listing.subType === "Production Cars & Buses" ||
        listing.subType === "Car"
      );
    if (sub === "Bus Travels")
      return (
        listing.subType === "Bus" ||
        listing.subType === "Mini Bus" ||
        listing.subType === "Tempo"
      );
    if (sub === "Trucks")
      return [
        "Light Trucks (LCV)",
        "Medium Trucks (MCV)",
        "Heavy Trucks (HCV)",
        "LCV",
        "MCV",
        "HCV",
        "Truck",
      ].includes(listing.subType);
    if (sub === "Heavy Support Vehicle")
      return listing.subType === "Crane" || listing.subType === "Heavy Support";
    return false;
  }

  if (category === "Studio") {
    if (listing.type !== "Studio") return false;
    const categoryLabel = listing.category?.toLowerCase() ?? "";
    const subTypeLower = listing.subType.toLowerCase();
    if (sub === "Audio") {
      return (
        listing.subType === "Audio" ||
        listing.subType === "Recording" ||
        subTypeLower.includes("audio") ||
        categoryLabel.includes("audio")
      );
    }
    if (sub === "Video") {
      return (
        listing.subType === "Video" ||
        subTypeLower.includes("video") ||
        categoryLabel.includes("video")
      );
    }
    return listing.subType === sub;
  }

  return listing.type === category && listing.subType === sub;
}

export function parseRentalListingResponse(response: unknown): {
  results: unknown[];
  next: string | null;
  count: number | null;
} {
  const res = response as Record<string, unknown>;
  const data = res?.data as Record<string, unknown> | undefined;
  const envelope =
    data && Array.isArray(data.results) ? data : res;

  const countRaw = envelope?.count ?? envelope?.total_count;
  const count = typeof countRaw === "number" ? countRaw : null;

  return {
    results: (Array.isArray(envelope?.results) ? envelope.results : []) as unknown[],
    next: (envelope?.links as { next?: string } | undefined)?.next ??
      (typeof envelope?.next === "string" ? envelope.next : null),
    count,
  };
}

export function normalizeRateDiscounts(
  rate: any,
): Array<{ value: number; discount_percent: number; id?: string }> {
  const raw = rate?.rate_type_discount || rate?.discounts || [];
  return raw
    .map((d: any) => ({
      id: d.id,
      value: Number(d.value ?? d.days ?? 0),
      discount_percent: Number(d.discount_percent ?? d.percentOff ?? 0),
    }))
    .filter((d: { value: number; discount_percent: number }) => d.value > 0 && d.discount_percent > 0)
    .sort((a: { value: number }, b: { value: number }) => b.value - a.value);
}

export const DEFAULT_REEL_DISCOUNT_TIERS = [
  { value: 10, discount_percent: 20 },
  { value: 7, discount_percent: 15 },
  { value: 5, discount_percent: 10 },
  { value: 3, discount_percent: 5 },
];

export function countBookingDays(
  dateRange: DateRange | undefined,
  selectedDays: number[],
): number {
  if (!dateRange?.from || !dateRange?.to) return 0;

  let count = 0;
  let curr = new Date(dateRange.from);
  const end = new Date(dateRange.to);

  while (curr <= end) {
    const dayIndex = (curr.getDay() + 6) % 7;
    if (selectedDays.includes(dayIndex)) count++;
    curr = addDays(curr, 1);
  }

  return count;
}

export function calculateHoursPerDay(
  totalHours: number,
  bookingDayCount: number,
): number {
  if (bookingDayCount <= 0 || totalHours <= 0) return 0;
  return totalHours / bookingDayCount;
}

export const calculateCommercials = (
  billingMode: string,
  serviceType: string,
  quantity: number,
  details: any,
  bundleItems: any,
  fullSuiteMixType: "5.1" | "7.1" | "atmos",
  isAudio: boolean,
  isPost: boolean,
  isVFX: boolean,
  outputFormats: string[],
  addOnlineConform: boolean,
  applyTDS: boolean,
  discountAmount: number,
  productDetails?: any,
) => {
  let baseCost = 0;
  let labCost = 0;

  const serviceRates = productDetails?.details?.assets_details?.service_rates;
  const hasDynamicRates = serviceRates && serviceRates.length > 0;

  if (hasDynamicRates) {
    const selectedServiceRate = findServiceRate(serviceRates, serviceType);

    const isBulk = billingMode === "movie_pkg" || billingMode === "bulk";
    const isFullSuite = serviceType === "full_suite";
    const applyDiscount = isBulk || isFullSuite;

    // 1. Base Cost Calculation
    if (isFullSuite) {
      if (isAudio) {
        if (bundleItems.dubbing) {
          const dubbingService = findServiceRate(serviceRates, "voice_dialogue")
            ?? findServiceRate(serviceRates, "dubbing");
          baseCost += parseFloat(dubbingService?.full_movie_price || "0");
        }
        if (bundleItems.sfx) {
          const sfxService = findServiceRate(serviceRates, "sound_design")
            ?? findServiceRate(serviceRates, "sfx");
          baseCost += parseFloat(sfxService?.full_movie_price || "0");
        }
        if (bundleItems.mixing) {
          const mixingService = findServiceRate(serviceRates, "mix_mastering")
            ?? findServiceRate(serviceRates, "mixing");
          baseCost += parseFloat(mixingService?.full_movie_price || "0");
        }
        if (bundleItems.songs) {
          baseCost += 150000; // Est flat fee for 5 songs
        }
      } else if (isPost) {
        if (bundleItems.editing) {
          const editingService = findServiceRate(serviceRates, "editing");
          baseCost += parseFloat(editingService?.full_movie_price || "0");
        }
        if (bundleItems.di) {
          const diService = findServiceRate(serviceRates, "di")
            ?? findServiceRate(serviceRates, "mix_mastering");
          baseCost += parseFloat(diService?.full_movie_price || "0");
        }
      } else if (isVFX) {
        const vfxService = findServiceRate(serviceRates, "full_suite")
          ?? findServiceRate(serviceRates, "vfx");
        baseCost += parseFloat(vfxService?.full_movie_price || "0");
      }
    } else if (selectedServiceRate) {
      const mixBilling = parseMixBillingMode(billingMode);

      if (serviceType === "mix_mastering" && mixBilling) {
        const variantEntry = findMixVariantEntry(
          selectedServiceRate,
          mixBilling.variantCode,
        );

        if (mixBilling.rateCode === "movie_pkg") {
          baseCost = parseFloat(variantEntry?.full_movie_price || "0");
        } else {
          const activeRate = variantEntry?.rates?.find(
            (r: any) => r.rate_type?.code === mixBilling.rateCode,
          );
          if (activeRate) {
            const price = parseFloat(activeRate.price || "0");
            let discountPercent = 0;
            const rateUnit = activeRate.rate_type?.unit;
            let rateDiscounts = normalizeRateDiscounts(activeRate);
            if (rateUnit === "reel" && rateDiscounts.length === 0) {
              rateDiscounts = DEFAULT_REEL_DISCOUNT_TIERS;
            }
            if (rateDiscounts.length > 0) {
              const applicableDiscounts = rateDiscounts.filter(
                (d) => quantity >= (d.value || 0),
              );
              if (applicableDiscounts.length > 0) {
                discountPercent = applicableDiscounts[0].discount_percent || 0;
              }
            }
            const isFixed = activeRate.rate_type?.is_fixed;
            baseCost =
              price * (isFixed ? 1 : quantity) * (1 - discountPercent / 100);
          }
        }
      } else if (billingMode === "movie_pkg") {
        const price = parseFloat(selectedServiceRate.full_movie_price || "0");
        const isBulkHourly = ["voice_dialogue", "dubbing"].includes(serviceType);
        baseCost = isBulkHourly ? price * quantity : price;
      } else {
        const activeRate = selectedServiceRate.rates?.find(
          (r: any) => r.rate_type?.code === billingMode,
        );
        if (activeRate && billingMode !== "movie_pkg") {
          const price = parseFloat(activeRate.price || "0");
          let discountPercent = 0;
          const rateUnit = activeRate.rate_type?.unit;
          let rateDiscounts = normalizeRateDiscounts(activeRate);
          if (rateUnit === "reel" && rateDiscounts.length === 0) {
            rateDiscounts = DEFAULT_REEL_DISCOUNT_TIERS;
          }
          if (rateDiscounts.length > 0) {
            const applicableDiscounts = rateDiscounts.filter(
              (d) => quantity >= (d.value || 0),
            );
            if (applicableDiscounts.length > 0) {
              discountPercent = applicableDiscounts[0].discount_percent || 0;
            }
          }
          const isFixed = activeRate.rate_type?.is_fixed;
          baseCost =
            price * (isFixed ? 1 : quantity) * (1 - discountPercent / 100);
        }
      }
    }

    // 2. Deliverables (Lab Charges) Calculation
    const mixBilling = parseMixBillingMode(billingMode);
    const mixVariantEntry =
      serviceType === "mix_mastering" && mixBilling
        ? findMixVariantEntry(selectedServiceRate, mixBilling.variantCode)
        : null;
    const deliverablesSource =
      mixVariantEntry?.service_deliverable ||
      selectedServiceRate?.service_deliverable;

    if (deliverablesSource) {
      deliverablesSource.forEach((deliv: any) => {
        if (outputFormats.includes(deliv.id || deliv.name)) {
          let price = parseFloat(deliv.price || "0");
          if (applyDiscount) {
            const discountFactor = isFullSuite ? 0.5 : 0.7;
            price = Math.ceil(price * discountFactor);
          }
          labCost += price;
        }
      });
    }

    // 3. Additional Cost (Add-ons)
    let additionalCost = 0;
    if (addOnlineConform) {
      additionalCost += 20000;
    }

    const totalBeforeDiscount = baseCost + labCost + additionalCost;
    const platformFee = Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
    const subTotal = Math.max(
      0,
      totalBeforeDiscount + platformFee - discountAmount,
    );
    const gst = subTotal * 0.18;
    const grossTotal = subTotal + gst;
    const tds = applyTDS ? subTotal * 0.1 : 0;
    const netPayable = grossTotal - tds;
    const advanceAmount = Math.ceil(netPayable * 0.3);

    return {
      baseCost,
      labCost,
      additionalCost,
      platformFee,
      subTotal,
      gst,
      grossTotal,
      tds,
      netPayable,
      advanceAmount,
      applyDiscount,
      isFullSuite,
      discountAmount,
    };
  }

  const isBulk = billingMode === "movie_pkg";
  const isFullSuite = serviceType === "full_suite";
  const applyDiscount = isBulk || isFullSuite; // Discount for Bulk or Full Suite

  if (isAudio) {
    if (serviceType === "full_suite") {
      // Bundle Calculation
      if (bundleItems.dubbing)
        baseCost += details.pricing.dubbing_movie_pkg || 0;
      if (bundleItems.sfx) baseCost += details.pricing.sfx_movie || 0;
      if (bundleItems.mixing) {
        if (fullSuiteMixType === "5.1")
          baseCost += details.pricing.mix_51_movie || 0;
        else if (fullSuiteMixType === "7.1")
          baseCost += details.pricing.mix_71_movie || 0;
        else baseCost += details.pricing.mix_atmos_movie || 0;
      }
      if (bundleItems.songs) baseCost += 150000; // Est flat fee for 5 songs
    } else if (serviceType === "dubbing") {
      if (billingMode === "hourly")
        baseCost = (details.pricing.dubbing_hr || 0) * quantity;
      if (billingMode === "daily") {
        let cost = (details.pricing.dubbing_day || 0) * quantity;
        if (quantity >= 30)
          cost *= 0.75; // 25% discount
        else if (quantity >= 15)
          cost *= 0.8; // 20% discount
        else if (quantity >= 10)
          cost *= 0.85; // 15% discount
        else if (quantity >= 7)
          cost *= 0.9; // 10% discount
        else if (quantity >= 3) cost *= 0.95; // 5% discount
        baseCost = cost;
      }
      if (billingMode === "movie_pkg")
        baseCost = (details.pricing.dubbing_bulk_hr || 0) * quantity;
    } else if (serviceType === "sfx") {
      if (billingMode === "per_min")
        baseCost = (details.pricing.sfx_min || 0) * quantity;
      if (billingMode === "per_reel")
        baseCost = (details.pricing.sfx_reel || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = details.pricing.sfx_movie || 0;
    } else if (serviceType === "mixing") {
      if (billingMode === "mix_51")
        baseCost = (details.pricing.mix_51_min || 0) * quantity;
      if (billingMode === "mix_71")
        baseCost = (details.pricing.mix_71_min || 0) * quantity;
      if (billingMode === "mix_atmos")
        baseCost = (details.pricing.mix_atmos_min || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = details.pricing.mix_movie_pkg || 0;
    }
  } else if (isPost) {
    if (serviceType === "full_suite") {
      if (bundleItems.editing) baseCost += details.pricing.edit_movie || 0;
      if (bundleItems.di) baseCost += details.pricing.di_movie || 0;
    } else if (serviceType === "editing") {
      if (billingMode === "hourly")
        baseCost = (details.pricing.edit_hr || 0) * quantity;
      if (billingMode === "daily")
        baseCost = (details.pricing.edit_day || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = details.pricing.edit_movie || 0;
    } else if (serviceType === "di") {
      if (billingMode === "hourly")
        baseCost = (details.pricing.di_hr || 0) * quantity;
      if (billingMode === "daily")
        baseCost = (details.pricing.di_day || 0) * quantity;
      if (billingMode === "movie_pkg") baseCost = details.pricing.di_movie || 0;
    }
  } else if (isVFX) {
    if (serviceType === "full_suite") {
      baseCost = details.pricing.vfx_movie_pkg || 0;
    } else if (serviceType === "cgi") {
      if (billingMode === "per_sec")
        baseCost = (details.pricing.cgi_sec_2d || 0) * quantity;
      if (billingMode === "per_sec_3d")
        baseCost = (details.pricing.cgi_sec_3d || 0) * quantity;
      if (billingMode === "per_asset")
        baseCost = (details.pricing.cgi_asset || 0) * quantity;
    } else if (serviceType === "comp") {
      if (billingMode === "per_shot_simple")
        baseCost = (details.pricing.comp_shot_simple || 0) * quantity;
      if (billingMode === "per_shot_complex")
        baseCost = (details.pricing.comp_shot_complex || 0) * quantity;
    } else if (serviceType === "advanced") {
      if (billingMode === "vp_stage_day")
        baseCost = (details.pricing.vp_stage_day || 0) * quantity;
      if (billingMode === "mocap_day")
        baseCost = (details.pricing.mocap_day || 0) * quantity;
      if (billingMode === "sim_shot")
        baseCost = (details.pricing.sim_shot || 0) * quantity;
    }
  } else {
    if (billingMode === "shift_8")
      baseCost = (details.pricing.shift_8 || 0) * quantity;
    if (billingMode === "shift_12")
      baseCost = (details.pricing.shift_12 || 0) * quantity;
    if (billingMode === "lockout")
      baseCost = (details.pricing.lockout || 0) * quantity;
  }

  labCost = 0;
  const currentOutputs = details.pricing.service_outputs
    ? details.pricing.service_outputs[serviceType]
    : details.pricing.outputs;

  if (currentOutputs) {
    outputFormats.forEach((fmt) => {
      let price = currentOutputs[fmt] || 0;
      // Apply discount if Full Suite or Bulk Package is selected
      if (applyDiscount) {
        // 50% for Full Suite, 30% for Bulk Movie Pkg
        const discountFactor = isFullSuite ? 0.5 : 0.7;
        price = Math.ceil(price * discountFactor);
      }
      labCost += price;
    });
  }

  // Additional Services (e.g. Online Conform)
  let additionalCost = 0;
  if (addOnlineConform) {
    additionalCost += 20000;
  }

  const totalBeforeDiscount = baseCost + labCost + additionalCost;
  const platformFee = Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
  const subTotal = Math.max(
    0,
    totalBeforeDiscount + platformFee - discountAmount,
  );
  const gst = subTotal * 0.18;
  const grossTotal = subTotal + gst;
  const tds = applyTDS ? subTotal * 0.1 : 0;
  const netPayable = grossTotal - tds;
  const advanceAmount = Math.ceil(netPayable * 0.3);

  return {
    baseCost,
    labCost,
    additionalCost,
    platformFee,
    subTotal,
    gst,
    grossTotal,
    tds,
    netPayable,
    advanceAmount,
    applyDiscount,
    isFullSuite,
    discountAmount,
  };
};
