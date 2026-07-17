import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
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
} from "@/lib/rental/mixMastering";
import {
  getFullSuiteServiceRate,
  findFullSuiteComponentRate,
  findFullSuiteMixVariantEntry,
  type FullSuiteComponentKey,
} from "@/lib/rental/fullSuiteBundle";

/**
 * Current rental selection state needed to build a booking payload. Sourced
 * from `ProductDetail` (the orchestrator that holds all selection state).
 */
export interface RentalSelectionState {
  /** Full asset-details response from `useAssetDetails` (productDetails). */
  productDetails: any;
  serviceType: string;
  billingMode: string;
  quantity: number;
  dateRange: DateRange | undefined;
  timeSlot: { start: string; end: string };
  /** Selected deliverable keys (`deliverable.id || deliverable.name`). */
  outputFormats: string[];
  /** Full Suite bundle toggles (dubbing/mixing/sfx/songs/editing/di). */
  bundleItems?: Record<string, boolean>;
  /** Selected mix format id for the Full Suite mixing component. */
  fullSuiteMixType?: string;
  add_ons?: string[];
}

/**
 * The rental item payload shared by BOTH flows:
 *  - Add to Budget  -> POST /api/cart/producer/cart/  (item_type: "rental")
 *  - Book Now        -> booking_data.rental_items[0]   (POST create-payment)
 *
 * Only `rental_item` + `quantity` are guaranteed; every pricing PK is included
 * only when it can be resolved from the current selection. The backend accepts
 * a partial payload (it sets each field only if present).
 */
export interface RentalItemPayload {
  rental_item: string;
  service_rate?: string;
  /** ServiceRateTypePricing PKs. Array: a Full Suite books several components. */
  service_rate_type?: string[];
  /** StudioVariantRateTypePricing PK - a Direct Variant's priced rate tier. */
  variant_type?: string;
  /** StudioServiceVariant PK - the selected variant (Direct Variant + Full Suite mixing). */
  service_variant?: string;
  deliverable?: string[];
  add_ons?: string[];
  from_date?: string;
  to_date?: string;
  start_time?: string;
  end_time?: string;
  quantity: number;
}

const toDateStr = (d?: Date): string | undefined =>
  d ? format(d, "yyyy-MM-dd") : undefined;

/**
 * Resolve the RentalItem PK. `productDetails.id` is the RentalItem PK; the
 * nested `assets_details.rental_item.id` is a defensive fallback.
 */
export function resolveRentalItemId(productDetails: any): string {
  const id =
    productDetails?.id ??
    productDetails?.details?.assets_details?.rental_item?.id ??
    "";
  return id ? String(id) : "";
}

/**
 * Build the shared rental item payload from the current selection state.
 *
 * Extracts the resolvable pricing PKs:
 *  - service_rate       <- selected StudioServiceRate `.id`
 *  - service_rate_type  <- active ServiceRateTypePricing `.id` (non-mix rates)
 *  - variant_type       <- active StudioVariantRateTypePricing `.id` (mix)
 *  - deliverable[]      <- selected DeliverableAndMastering `.id`s
 *
 * add_ons / additional_service / equipment_pricing are intentionally omitted:
 * there is no UI in the current ProductDetail selection surface that yields
 * those PKs, so we send the minimum viable payload the backend accepts.
 */
export function buildRentalItemPayload(
  state: RentalSelectionState,
): RentalItemPayload {
  const {
    productDetails,
    serviceType,
    billingMode,
    quantity,
    dateRange,
    timeSlot,
    outputFormats,
    bundleItems,
    fullSuiteMixType,
    add_ons,
  } = state;

  const payload: RentalItemPayload = {
    rental_item: resolveRentalItemId(productDetails),
    quantity: quantity > 0 ? quantity : 1,
  };

  if (add_ons?.length) payload.add_ons = add_ons;

  const fromDate = toDateStr(dateRange?.from);
  const toDate = toDateStr(dateRange?.to ?? dateRange?.from);
  if (fromDate) payload.from_date = fromDate;
  if (toDate) payload.to_date = toDate;
  if (timeSlot?.start) payload.start_time = timeSlot.start;
  if (timeSlot?.end) payload.end_time = timeSlot.end;

  const assetsDetails = productDetails?.details?.assets_details;
  const serviceRates = getStudioDisplayServiceRates(assetsDetails);

  // Deliverables: `outputFormats` holds `deliverable.id || deliverable.name`
  // keys; collect only the ones that map to a real DeliverableAndMastering PK.
  const attachDeliverables = (rateForDeliverables: any) => {
    if (!outputFormats?.length) return;
    const deliverables = resolveServiceDeliverables(
      rateForDeliverables,
      serviceType,
      billingMode,
    );
    const ids = (deliverables || [])
      .filter(
        (d: any) => d?.id && outputFormats.includes(String(d.id || d.name)),
      )
      .map((d: any) => String(d.id));
    if (ids.length) payload.deliverable = ids;
  };

  // --- FULL SUITE ---------------------------------------------------------
  // One item: `service_rate_type[]` = the active non-mix components (each a
  // ServiceRateTypePricing row inside full_suite.rates[]) and `service_variant`
  // = the selected mixing variant. The backend sums:
  //   sum(service_rate_type[].price * qty) + service_variant.allocated_value * qty
  if (isFullSuiteServiceType(serviceType) && bundleItems) {
    const fullSuite = getFullSuiteServiceRate(serviceRates);
    if (fullSuite?.id) payload.service_rate = String(fullSuite.id);

    const rateTypeIds: string[] = [];
    const rowComponents: FullSuiteComponentKey[] = [
      "dubbing",
      "songs",
      "sfx",
      "editing",
      "di",
    ];
    for (const key of rowComponents) {
      if (!bundleItems[key]) continue;
      const row = findFullSuiteComponentRate(serviceRates, key);
      if (row?.id) rateTypeIds.push(String(row.id));
    }
    if (rateTypeIds.length) payload.service_rate_type = rateTypeIds;

    if (bundleItems.mixing) {
      const mixVariant = findFullSuiteMixVariantEntry(
        serviceRates,
        fullSuiteMixType ?? "",
      );
      if (mixVariant?.id) payload.service_variant = String(mixVariant.id);
    }

    attachDeliverables(fullSuite);
    return payload;
  }

  // --- SIMPLE / DIRECT VARIANT -------------------------------------------
  const selectedServiceRate = findServiceRate(serviceRates, serviceType);
  if (selectedServiceRate?.id) {
    payload.service_rate = String(selectedServiceRate.id);
  }

  const mixBilling = parseMixBillingMode(billingMode);
  if (serviceType === "mix_mastering" && mixBilling) {
    // Direct Variant: `service_variant` (StudioServiceVariant) + `variant_type`
    // (its priced StudioVariantRateTypePricing). Backend prices variant_type.price * qty.
    const variantEntry = findMixVariantEntry(
      selectedServiceRate,
      mixBilling.variantCode,
    );
    if (variantEntry?.id) payload.service_variant = String(variantEntry.id);
    const activeVariantRate = getVariantRateEntries(
      variantEntry,
      selectedServiceRate,
    ).find((r: any) => r.rate_type?.code === mixBilling.rateCode);
    if (activeVariantRate?.id) {
      payload.variant_type = String(activeVariantRate.id);
    }
  } else if (billingMode && billingMode !== "movie_pkg") {
    // Simple rate tier -> service_rate_type as a single-element array.
    const activeRate = selectedServiceRate?.rates?.find(
      (r: any) => r.rate_type?.code === billingMode,
    );
    if (activeRate?.id) {
      payload.service_rate_type = [String(activeRate.id)];
    }
  }

  attachDeliverables(selectedServiceRate);
  return payload;
}

/**
 * The rental items to book. Now that the backend prices a single item off
 * `service_rate_type[]` (Full Suite components) + `service_variant`/`variant_type`,
 * every booking is one item - no decomposition needed.
 */
export function buildRentalItems(state: RentalSelectionState): RentalItemPayload[] {
  return [buildRentalItemPayload(state)];
}
