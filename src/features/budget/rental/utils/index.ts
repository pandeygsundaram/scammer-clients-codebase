import type { RentalListingCategory } from "../api";
import { addDays } from "date-fns";
import { DateRange } from "react-day-picker";
import {
  findServiceRate,
  getStudioDisplayServiceRates,
  isFullSuiteServiceType,
} from "@/lib/rental/serviceRates";
import {
  findMixVariantEntry,
  getVariantRateEntries,
  parseMixBillingMode,
  resolveServiceDeliverables,
  resolveVariantFullMoviePackage,
} from "@/lib/rental/mixMastering";
import {
  getDeliverableBundlePricing,
  resolveBundleDiscountPercent,
} from "@/features/rental/studio/utils/deliverablePricing";
import {
  getDubbingSuitePrice,
  getDubbingSuiteSubtext,
  getDiColourSuitePrice,
  getDiColourSuiteSubtext,
  getFullSuiteMixPrice,
  getOfflineEditingSuitePrice,
  getOfflineEditingSuiteSubtext,
  getSongRecordingPrice,
  getSongRecordingSubtext,
  getSoundDesignSuitePrice,
  getSoundDesignSuiteSubtext,
  type FullSuiteMixType,
} from "@/lib/rental/fullSuiteBundle";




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
  audio_studio: "Studio",
  video_studio: "Studio",
  equipment: "Equipment",
  vehicle: "Production Vehicle",
  locations: "Location",
  props: "Props",
  costumes: "Costume",
};

export function resolveListingCategory(item: {
  category?: { code?: string; name?: string; type?: string } | string;
  type?: string;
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

  // Equipment listings from the API often arrive with descriptive category
  // names (e.g. "Cinema Camera", "LED Light") instead of the canonical code "equipment".
  // We check for known equipment keywords to correctly group these items under "Equipment".
  const EQUIPMENT_KEYWORDS = [
    "camera",
    "lens",
    "light",
    "drone",
    "generator",
    "audio",
    "stabilizer",
    "dslr",
    "mirrorless",
  ];
  const isEquipmentName = EQUIPMENT_KEYWORDS.some((kw) =>
    nameLower.includes(kw),
  );

  const rawType = (typeof raw === "object" ? (raw?.type || raw?.code) : undefined) || item.type;
  const mappedType = rawType ? API_CODE_TO_UI_TYPE[rawType.toLowerCase()] : undefined;

  const type =
    mappedType ||
    API_CODE_TO_UI_TYPE[categoryCode] ||
    (nameLower.includes("studio") ? "Studio" : "") ||
    (isEquipmentName ? "Equipment" : "") ||
    (nameLower.includes("equipment") ? "Equipment" : "") ||
    (nameLower.includes("vehicle") ? "Production Vehicle" : "") ||
    (nameLower.includes("location") ? "Location" : "") ||
    (nameLower.includes("prop") ? "Props" : "") ||
    (nameLower.includes("costume") ? "Costume" : "") ||
    categoryName.split(" ").slice(-1)[0] ||
    "Studio";

  // For equipment items, derive the subType from the matched keyword
  // (e.g. "Cinema Camera" → "Camera") rather than just the first word.
  let subType: string;
  if (type === "Equipment" && isEquipmentName) {
    const matchedKeyword = EQUIPMENT_KEYWORDS.find((kw) =>
      nameLower.includes(kw),
    );
    if (matchedKeyword === "dslr" || matchedKeyword === "mirrorless") {
      subType = "Camera";
    } else {
      subType = matchedKeyword
        ? matchedKeyword.charAt(0).toUpperCase() + matchedKeyword.slice(1)
        : categoryName.split(" ")[0] || "General";
    }
  } else {
    subType = categoryName.split(" ")[0] || "General";
  }

  return {
    categoryCode,
    type,
    subType,
    categoryName: categoryName || undefined,
  };
}

export type CameraTypeBadge = {
  label: "CINEMA" | "MIRRORLESS";
  kind: "cinema" | "mirrorless";
};

/**
 * Resolve Cinema / Mirrorless badge for camera equipment on the producer
 * Commercial Quote header. Uses the leaf subcategory on the rental item
 * (preferred) with product listing fields as fallback.
 */
export function resolveCameraTypeBadge(params: {
  rentalItem?: {
    main_category?: { code?: string; name?: string } | null;
    category?: { code?: string; name?: string } | null;
  } | null;
  product?: {
    type?: string;
    subType?: string;
    category?: string;
    categoryCode?: string;
  } | null;
}): CameraTypeBadge | null {
  const mainCode = (
    params.rentalItem?.main_category?.code ||
    params.product?.categoryCode ||
    ""
  ).toLowerCase();
  const mainName = (params.rentalItem?.main_category?.name || "").toLowerCase();
  const subCode = (params.rentalItem?.category?.code || "").toLowerCase();
  const subName = (
    params.rentalItem?.category?.name ||
    params.product?.category ||
    ""
  ).toLowerCase();
  const productSubType = (params.product?.subType || "").toLowerCase();

  const isCamera =
    mainCode === "camera" ||
    mainName === "camera" ||
    productSubType === "camera" ||
    mainCode.includes("cinema") ||
    mainCode.includes("mirrorless") ||
    subName.includes("cinema camera") ||
    /(^|\s)mirrorless(\s|$)/.test(subName) ||
    subName.includes("mirrorless camera");

  if (!isCamera) return null;

  const blob = `${mainCode} ${mainName} ${subCode} ${subName}`;
  if (blob.includes("mirrorless")) {
    return { label: "MIRRORLESS", kind: "mirrorless" };
  }
  if (blob.includes("cinema")) {
    return { label: "CINEMA", kind: "cinema" };
  }
  return null;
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

  const countRaw = envelope?.total_count ?? envelope?.count;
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
  curr.setHours(0, 0, 0, 0);
  const end = new Date(dateRange.to);
  end.setHours(0, 0, 0, 0);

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
  fullSuiteMixType: string,
  isAudio: boolean,
  isPost: boolean,
  isVFX: boolean,
  outputFormats: string[],
  addOnlineConform: string[] | boolean,
  applyTDS: boolean,
  discountAmount: number,
  productDetails?: any,
  operatorShift?: string | string[],
) => {
  let baseCost = 0;
  let labCost = 0;

  const assetsDetails = productDetails?.details?.assets_details;
  const serviceRates = getStudioDisplayServiceRates(assetsDetails);
  const hasDynamicRates = serviceRates && serviceRates.length > 0;

  if (hasDynamicRates) {
    const selectedServiceRate = findServiceRate(serviceRates, serviceType);

    const isBulk =
      billingMode === "movie_pkg" ||
      billingMode === "bulk" ||
      (typeof billingMode === "string" &&
        (billingMode.endsWith("_movie") || billingMode.endsWith("_pkg")));
    const isFullSuite = isFullSuiteServiceType(serviceType);
    const applyDiscount = isBulk || isFullSuite;

    // 1. Base Cost Calculation
    if (isFullSuite) {
      if (isAudio) {
        if (bundleItems.dubbing) {
          baseCost += getDubbingSuitePrice(serviceRates);
        }
        if (bundleItems.sfx) {
          baseCost += getSoundDesignSuitePrice(serviceRates);
        }
        if (bundleItems.mixing) {
          baseCost += getFullSuiteMixPrice(
            serviceRates,
            fullSuiteMixType as FullSuiteMixType,
          );
        }
        if (bundleItems.songs) {
          baseCost += getSongRecordingPrice(serviceRates);
        }
      } else if (isPost) {
        if (bundleItems.editing) {
          baseCost += getOfflineEditingSuitePrice(serviceRates);
        }
        if (bundleItems.di) {
          baseCost += getDiColourSuitePrice(serviceRates);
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
          const moviePackage = resolveVariantFullMoviePackage(variantEntry);
          baseCost = parseFloat(
            moviePackage.fullPackagePrice ||
              variantEntry?.full_movie_price ||
              "0",
          );
        } else {
          const activeRate = getVariantRateEntries(
            variantEntry,
            selectedServiceRate,
          ).find((r: any) => r.rate_type?.code === mixBilling.rateCode);
          if (activeRate) {
            const price = parseFloat(activeRate.price || "0");
            let discountPercent = 0;
            const rateUnit = activeRate.rate_type?.unit;
            let rateDiscounts = normalizeRateDiscounts(activeRate);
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
    const deliverablesSource = resolveServiceDeliverables(
      selectedServiceRate,
      serviceType,
      billingMode,
    );

    if (deliverablesSource) {
      let discountPercent = 0;
      if (applyDiscount) {
        if (isFullSuite) {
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

      deliverablesSource.forEach((deliv: any) => {
        if (outputFormats.includes(deliv.id || deliv.name)) {
          const pricing = getDeliverableBundlePricing(
            deliv.price,
            applyDiscount ? discountPercent : 0,
          );
          labCost += pricing.discounted;
        }
      });
    }

    // 3. Additional Cost (Add-ons)
    let additionalCost = 0;
    if (Array.isArray(addOnlineConform)) {
      const movieRate = assetsDetails?.equipment_pricing?.find((p: any) => {
        const name = typeof p.rate_type === "object" ? p.rate_type?.name : p.rate_type;
        const code = typeof p.rate_type === "object" ? p.rate_type?.code : undefined;
        return (
          code === "movie_package" ||
          code === "movie_pkg" ||
          code === "movie_package_lenss" ||
          code === "full-schedule" ||
          code === "full_schedule" ||
          code === "complete_movie_package" ||
          (typeof code === "string" &&
            (code.startsWith("movie_package") ||
              code.startsWith("full-schedule") ||
              code.startsWith("full_schedule"))) ||
          name === "Movie Package" ||
          name === "Complete Movie Package" ||
          name === "Full Schedule"
        );
      });
      const movieDays = movieRate ? Number(movieRate.duration) : 30;
      const daysCount = billingMode === "movie_pkg" ? movieDays : quantity;

      const addOns = assetsDetails?.add_on || [];
      addOns.forEach((addon: any) => {
        if (addOnlineConform.includes(addon.id)) {
          const price = parseFloat(addon.price || "0");
          const isPerDay = addon.per_day === true;
          additionalCost += isPerDay ? price * daysCount : price;
        }
      });
    } else if (addOnlineConform === true) {
      additionalCost += 20000;
    }

    let operatorCost = 0;
    const isEquipment = !!assetsDetails?.equipment_pricing?.length;
    if (isEquipment) {
      const isOperatorIncluded = assetsDetails?.is_operator_charge_included !== false;
      if (!isOperatorIncluded) {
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
        const selectedCallSheetsCount = selectedShifts.length || 1;
        // Operator cost follows selected call-sheet shifts only — not rental day quantity.
        operatorCost = selectedCallSheetsCount * numOperators * operatorRate;
      }
    }

    const totalBeforeDiscount = baseCost + labCost + additionalCost + operatorCost;
    const platformFee = (productDetails?.platform_fee !== undefined && productDetails?.platform_fee !== null)
      ? Number(productDetails.platform_fee)
      : (assetsDetails?.platform_fee !== undefined && assetsDetails?.platform_fee !== null)
        ? Number(assetsDetails.platform_fee)
        : Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
    const subTotal = Math.max(
      0,
      totalBeforeDiscount + platformFee - discountAmount,
    );
    const gstPercent =
      (productDetails?.tax !== undefined && productDetails?.tax !== null ? Number(productDetails.tax) : undefined) ??
      (productDetails?.details?.assets_details?.rental_item?.main_category?.campaign_tax !== undefined && productDetails?.details?.assets_details?.rental_item?.main_category?.campaign_tax !== null ? Number(productDetails.details.assets_details.rental_item.main_category.campaign_tax) : undefined) ??
      (details?.campaign_tax !== undefined && details?.campaign_tax !== null ? Number(details.campaign_tax) : undefined) ??
      18;
    const gst = subTotal * (gstPercent / 100);
    const grossTotal = subTotal + gst;
    const tds = applyTDS ? subTotal * 0.1 : 0;
    const netPayable = grossTotal - tds;
    const advanceAmount = Math.ceil(netPayable * 0.3);

    return {
      baseCost,
      labCost,
      additionalCost,
      operatorCost,
      platformFee,
      subTotal,
      gst,
      gstPercent,
      grossTotal,
      tds,
      netPayable,
      advanceAmount,
      applyDiscount,
      isFullSuite,
      discountAmount,
    };
  }

  const isBulk =
    billingMode === "movie_pkg" ||
    (typeof billingMode === "string" &&
      (billingMode.endsWith("_movie") || billingMode.endsWith("_pkg")));
  const isFullSuite = isFullSuiteServiceType(serviceType);
  const applyDiscount = isBulk || isFullSuite; // Discount for Bulk or Full Suite

  const pricing = details?.pricing;
  if (!pricing) {
    const platformFee = 0;
    const subTotal = Math.max(0, platformFee - discountAmount);
    const gstPercent =
      (productDetails?.tax !== undefined && productDetails?.tax !== null ? Number(productDetails.tax) : undefined) ??
      (productDetails?.details?.assets_details?.rental_item?.main_category?.campaign_tax !== undefined && productDetails?.details?.assets_details?.rental_item?.main_category?.campaign_tax !== null ? Number(productDetails.details.assets_details.rental_item.main_category.campaign_tax) : undefined) ??
      (details?.campaign_tax !== undefined && details?.campaign_tax !== null ? Number(details.campaign_tax) : undefined) ??
      18;
    const gst = subTotal * (gstPercent / 100);
    const grossTotal = subTotal + gst;
    const tds = applyTDS ? subTotal * 0.1 : 0;

    return {
      baseCost: 0,
      labCost: 0,
      additionalCost: 0,
      operatorCost: 0,
      platformFee,
      subTotal,
      gst,
      gstPercent,
      grossTotal,
      tds,
      netPayable: grossTotal - tds,
      advanceAmount: 0,
      applyDiscount,
      isFullSuite,
      discountAmount,
    };
  }

  if (isAudio) {
    if (isFullSuiteServiceType(serviceType)) {
      // Bundle Calculation
      if (bundleItems.dubbing)
        baseCost += pricing.dubbing_movie_pkg || 0;
      if (bundleItems.sfx) baseCost += pricing.sfx_movie || 0;
      if (bundleItems.mixing) {
        if (fullSuiteMixType === "5.1")
          baseCost += pricing.mix_51_movie || 0;
        else if (fullSuiteMixType === "7.1")
          baseCost += pricing.mix_71_movie || 0;
        else baseCost += pricing.mix_atmos_movie || 0;
      }
      if (bundleItems.songs) baseCost += 150000; // Est flat fee for 5 songs
    } else if (serviceType === "dubbing") {
      if (billingMode === "hourly")
        baseCost = (pricing.dubbing_hr || 0) * quantity;
      if (billingMode === "daily") {
        let cost = (pricing.dubbing_day || 0) * quantity;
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
        baseCost = (pricing.dubbing_bulk_hr || 0) * quantity;
    } else if (serviceType === "sfx") {
      if (billingMode === "per_min")
        baseCost = (pricing.sfx_min || 0) * quantity;
      if (billingMode === "per_reel")
        baseCost = (pricing.sfx_reel || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = pricing.sfx_movie || 0;
    } else if (serviceType === "mixing") {
      if (billingMode === "mix_51")
        baseCost = (pricing.mix_51_min || 0) * quantity;
      if (billingMode === "mix_71")
        baseCost = (pricing.mix_71_min || 0) * quantity;
      if (billingMode === "mix_atmos")
        baseCost = (pricing.mix_atmos_min || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = pricing.mix_movie_pkg || 0;
    }
  } else if (isPost) {
    if (isFullSuiteServiceType(serviceType)) {
      if (bundleItems.editing) baseCost += pricing.edit_movie || 0;
      if (bundleItems.di) baseCost += pricing.di_movie || 0;
    } else if (serviceType === "editing") {
      if (billingMode === "hourly")
        baseCost = (pricing.edit_hr || 0) * quantity;
      if (billingMode === "daily")
        baseCost = (pricing.edit_day || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = pricing.edit_movie || 0;
    } else if (serviceType === "di") {
      if (billingMode === "hourly")
        baseCost = (pricing.di_hr || 0) * quantity;
      if (billingMode === "daily")
        baseCost = (pricing.di_day || 0) * quantity;
      if (billingMode === "movie_pkg") baseCost = pricing.di_movie || 0;
    }
  } else if (isVFX) {
    if (isFullSuiteServiceType(serviceType)) {
      baseCost = pricing.vfx_movie_pkg || 0;
    } else if (serviceType === "cgi") {
      if (billingMode === "per_sec")
        baseCost = (pricing.cgi_sec_2d || 0) * quantity;
      if (billingMode === "per_sec_3d")
        baseCost = (pricing.cgi_sec_3d || 0) * quantity;
      if (billingMode === "per_asset")
        baseCost = (pricing.cgi_asset || 0) * quantity;
    } else if (serviceType === "comp") {
      if (billingMode === "per_shot_simple")
        baseCost = (pricing.comp_shot_simple || 0) * quantity;
      if (billingMode === "per_shot_complex")
        baseCost = (pricing.comp_shot_complex || 0) * quantity;
    } else if (serviceType === "advanced") {
      if (billingMode === "vp_stage_day")
        baseCost = (pricing.vp_stage_day || 0) * quantity;
      if (billingMode === "mocap_day")
        baseCost = (pricing.mocap_day || 0) * quantity;
      if (billingMode === "sim_shot")
        baseCost = (pricing.sim_shot || 0) * quantity;
    }
  } else {
    if (billingMode === "shift_8")
      baseCost = (pricing.shift_8 || 0) * quantity;
    if (billingMode === "shift_12")
      baseCost = (pricing.shift_12 || 0) * quantity;
    if (billingMode === "lockout")
      baseCost = (pricing.lockout || 0) * quantity;
  }

  labCost = 0;
  const currentOutputs = pricing.service_outputs
    ? pricing.service_outputs[serviceType]
    : pricing.outputs;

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
  if (Array.isArray(addOnlineConform)) {
    const movieRate = assetsDetails?.equipment_pricing?.find((p: any) => {
      const name = typeof p.rate_type === "object" ? p.rate_type?.name : p.rate_type;
      const code = typeof p.rate_type === "object" ? p.rate_type?.code : undefined;
      return code === "movie_package" || code === "movie_pkg" || name === "Movie Package" || name === "Complete Movie Package";
    });
    const movieDays = movieRate ? Number(movieRate.duration) : 30;
    const daysCount = billingMode === "movie_pkg" ? movieDays : quantity;

    const addOns = assetsDetails?.add_on || [];
    addOns.forEach((addon: any) => {
      if (addOnlineConform.includes(addon.id)) {
        const price = parseFloat(addon.price || "0");
        const isPerDay = addon.per_day === true;
        additionalCost += isPerDay ? price * daysCount : price;
      }
    });
  } else if (addOnlineConform === true) {
    additionalCost += 20000;
  }

  const totalBeforeDiscount = baseCost + labCost + additionalCost;
  const platformFee = (productDetails?.platform_fee !== undefined && productDetails?.platform_fee !== null)
    ? Number(productDetails.platform_fee)
    : (assetsDetails?.platform_fee !== undefined && assetsDetails?.platform_fee !== null)
      ? Number(assetsDetails.platform_fee)
      : Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
  const subTotal = Math.max(
    0,
    totalBeforeDiscount + platformFee - discountAmount,
  );
  const gstPercent =
    (productDetails?.tax !== undefined && productDetails?.tax !== null ? Number(productDetails.tax) : undefined) ??
    (productDetails?.details?.assets_details?.rental_item?.main_category?.campaign_tax !== undefined && productDetails?.details?.assets_details?.rental_item?.main_category?.campaign_tax !== null ? Number(productDetails.details.assets_details.rental_item.main_category.campaign_tax) : undefined) ??
    (details?.campaign_tax !== undefined && details?.campaign_tax !== null ? Number(details.campaign_tax) : undefined) ??
    18;
  const gst = subTotal * (gstPercent / 100);
  const grossTotal = subTotal + gst;
  const tds = applyTDS ? subTotal * 0.1 : 0;
  const netPayable = grossTotal - tds;
  const advanceAmount = Math.ceil(netPayable * 0.3);

  return {
    baseCost,
    labCost,
    additionalCost,
    operatorCost: 0,
    platformFee,
    subTotal,
    gst,
    gstPercent,
    grossTotal,
    tds,
    netPayable,
    advanceAmount,
    applyDiscount,
    isFullSuite,
    discountAmount,
  };
};
