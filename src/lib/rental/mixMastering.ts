/** Mix variant accordion — per Figma: minute + reel only (movie pkg is separate). */
export const MIX_VARIANT_DISPLAY_UNITS = new Set(["minute", "min", "reel"]);

export function filterMixVariantDisplayRates(rates: any[]): any[] {
  return rates.filter((rate) =>
    MIX_VARIANT_DISPLAY_UNITS.has(rate.rate_type?.unit),
  );
}
export const MIX_FORMAT_ID_TO_VARIANT_CODE: Record<string, string> = {
  "5.1": "surround_5_1",
  "7.1": "surround_7_1",
  atmos: "dolby_atmos",
};

export const VARIANT_CODE_TO_MIX_FORMAT_ID: Record<string, string> = {
  surround_5_1: "5.1",
  surround_7_1: "7.1",
  dolby_atmos: "atmos",
};

const MIX_PRICING_UNIT_ORDER = ["hour", "day", "minute", "reel"] as const;

type RateTypeMeta = {
  id?: string;
  code: string;
  name: string;
  unit: string;
  is_fixed?: boolean;
  service_code?: string;
};

const DEFAULT_MIX_RATE_TYPES: Record<string, RateTypeMeta> = {
  hour: { code: "hourly_rate", name: "Hourly Rate", unit: "hour" },
  day: { code: "day_shift", name: "Day Shift", unit: "day" },
  minute: { code: "per_minute", name: "Per Minute", unit: "minute" },
  reel: { code: "per_reel", name: "Per Reel (MAX. 20 MIN)", unit: "reel" },
};

export function resolveVariantCode(variantEntry: any): string | undefined {
  return variantEntry?.variant?.code || variantEntry?.code;
}

/** Resolve stable variant code from add-studio mix format row (API UUID or legacy id). */
export function resolveMixFormatVariantCode(format: {
  id: string;
  code?: string;
  label?: string;
  isCustom?: boolean;
}): string {
  if (format.code) return format.code;

  const legacy = MIX_FORMAT_ID_TO_VARIANT_CODE[format.id];
  if (legacy) return legacy;

  if (format.isCustom) {
    return `custom_${format.id.replace(/-/g, "_")}`;
  }

  const slug = (format.label || format.id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return slug || format.id;
}

export function resolveVariantName(variantEntry: any): string {
  return (
    variantEntry?.variant?.name ||
    variantEntry?.name ||
    resolveVariantCode(variantEntry) ||
    "Mix Format"
  );
}

function normalizeRateTypeObject(rateType: any): RateTypeMeta | null {
  if (!rateType) return null;
  if (typeof rateType === "string") {
    return { id: rateType, code: rateType, name: rateType, unit: "minute" };
  }
  if (typeof rateType === "object" && rateType.code) {
    return {
      id: rateType.id,
      code: rateType.code,
      name: rateType.name || rateType.code,
      unit: rateType.unit,
      is_fixed: rateType.is_fixed,
      service_code: rateType.service_code,
    };
  }
  return null;
}

/** Collect rate-type metadata from a mix service_rate row. */
export function buildMixRateTypeCatalog(serviceRate?: any): RateTypeMeta[] {
  if (!serviceRate) return [];

  const catalog: RateTypeMeta[] = [];
  const seen = new Set<string>();

  const add = (rateType: any) => {
    const meta = normalizeRateTypeObject(rateType);
    if (!meta?.code || seen.has(meta.code)) return;
    seen.add(meta.code);
    catalog.push(meta);
  };

  for (const rate of serviceRate.rates || []) {
    add(rate.rate_type);
  }

  for (const variantEntry of serviceRate.variant || []) {
    for (const entry of variantEntry.pricing || variantEntry.rate_types || variantEntry.rates || []) {
      add(entry.rate_type);
    }
  }

  return catalog.sort((a, b) => {
    const ai = MIX_PRICING_UNIT_ORDER.indexOf(a.unit as (typeof MIX_PRICING_UNIT_ORDER)[number]);
    const bi = MIX_PRICING_UNIT_ORDER.indexOf(b.unit as (typeof MIX_PRICING_UNIT_ORDER)[number]);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
}

function inferFallbackUnits(entryCount: number, catalog: RateTypeMeta[]): string[] {
  if (catalog.length >= entryCount) {
    return catalog.slice(0, entryCount).map((item) => item.unit);
  }
  if (entryCount === 1) return ["minute"];
  if (entryCount === 2) return ["minute", "reel"];
  if (entryCount === 3) return ["hour", "minute", "reel"];
  return MIX_PRICING_UNIT_ORDER.slice(0, entryCount) as unknown as string[];
}

function hydrateRateType(
  entry: any,
  index: number,
  catalog: RateTypeMeta[],
  fallbackUnits: string[],
): RateTypeMeta {
  const fromEntry = normalizeRateTypeObject(entry?.rate_type);
  if (fromEntry?.code && fromEntry.unit) return fromEntry;

  if (fromEntry?.id) {
    const byId = catalog.find((item) => item.id === fromEntry.id);
    if (byId) return byId;
  }

  const unit = fallbackUnits[index] || MIX_PRICING_UNIT_ORDER[index] || "minute";
  return (
    catalog.find((item) => item.unit === unit) ||
    DEFAULT_MIX_RATE_TYPES[unit] ||
    DEFAULT_MIX_RATE_TYPES.minute
  );
}

export function findMoviePackageRateType(serviceFieldMeta: any): RateTypeMeta | null {
  for (const rate of serviceFieldMeta?.rate_type || []) {
    const code = (rate.code || "").toLowerCase();
    const name = (rate.name || "").toLowerCase();
    if (
      code === "movie_pkg" ||
      code === "full_movie" ||
      code.startsWith("movie") ||
      code.endsWith("movie") ||
      code.includes("_movie") ||
      code.includes("-movie") ||
      name.includes("full movie") ||
      name.includes("movie pkg") ||
      rate.unit === "movie"
    ) {
      return normalizeRateTypeObject(rate);
    }
  }
  return null;
}

const STANDARD_MIX_RATE_UNITS = new Set(["hour", "day", "minute", "reel"]);

function resolveEntryRateUnit(entry: any): string | undefined {
  const rt = entry?.rate_type;
  if (typeof rt === "object" && rt?.unit) return rt.unit;
  return undefined;
}

/** API may return `price`, `allocated_value`, or legacy `full_movie_price`. */
export function resolveRateEntryPrice(entry: any): string {
  if (entry?.price != null && String(entry.price).trim() !== "") {
    return String(entry.price);
  }
  if (
    entry?.allocated_value != null &&
    String(entry.allocated_value).trim() !== ""
  ) {
    return String(entry.allocated_value);
  }
  if (
    entry?.full_movie_price != null &&
    String(entry.full_movie_price).trim() !== ""
  ) {
    return String(entry.full_movie_price);
  }
  return "";
}

export function getVariantDeliverables(variantEntry: any): any[] {
  return variantEntry?.service_deliverable || variantEntry?.deliverables || [];
}

/** All deliverables across mix variants plus any service-level rows. */
export function aggregateMixServiceDeliverables(serviceRate: any): any[] {
  const aggregated: any[] = [];
  const seen = new Set<string>();

  const append = (deliv: any) => {
    const key =
      deliv?.id ||
      `${deliv?.name ?? ""}::${deliv?.description ?? ""}::${deliv?.price ?? ""}`;
    if (!key || seen.has(key)) return;
    seen.add(key);
    aggregated.push(deliv);
  };

  for (const variantEntry of serviceRate?.variant || []) {
    for (const deliv of getVariantDeliverables(variantEntry)) {
      append(deliv);
    }
  }

  for (const deliv of serviceRate?.service_deliverable || []) {
    append(deliv);
  }

  return aggregated;
}

export function resolveServiceDeliverables(
  serviceRate: any,
  serviceType: string,
  billingMode?: string,
): any[] {
  if (serviceType === "mix_mastering" && serviceRate?.variant?.length) {
    if (billingMode) {
      const mixBilling = parseMixBillingMode(billingMode);
      if (mixBilling?.variantCode) {
        const variantEntry = findMixVariantEntry(
          serviceRate,
          mixBilling.variantCode,
        );
        if (variantEntry) {
          return getVariantDeliverables(variantEntry);
        }
      }
    }
    const aggregated = aggregateMixServiceDeliverables(serviceRate);
    if (aggregated.length > 0) return aggregated;
  }
  return serviceRate?.service_deliverable || [];
}

export function isStandardMixRateEntry(entry: any): boolean {
  const unit = resolveEntryRateUnit(entry);
  return Boolean(unit && STANDARD_MIX_RATE_UNITS.has(unit));
}

export function isMixFullMoviePriceRow(entry: any): boolean {
  if (isMoviePackagePricingEntry(entry)) return true;
  if (isStandardMixRateEntry(entry)) return false;
  const hasPrice = Boolean(resolveRateEntryPrice(entry));
  return hasPrice && !entry?.duration;
}

export function isMixFullMovieDurationRow(entry: any): boolean {
  if (isStandardMixRateEntry(entry)) return false;
  return Boolean(entry?.duration) && !resolveRateEntryPrice(entry);
}

export function isMoviePackagePricingEntry(entry: any): boolean {
  const rt = entry?.rate_type;
  const code = (
    typeof rt === "object"
      ? rt?.code ?? ""
      : typeof rt === "string"
        ? rt
        : ""
  ).toLowerCase();
  const name = (
    typeof rt === "object" ? rt?.name ?? "" : ""
  ).toLowerCase();
  return (
    code === "movie_pkg" ||
    code === "full_movie" ||
    code.startsWith("movie") ||
    code.endsWith("movie") ||
    code.includes("_movie") ||
    code.includes("-movie") ||
    name.includes("full movie") ||
    name.includes("movie pkg")
  );
}

/** Full movie package on a mix variant — variant-level fields or legacy nested rows. */
export function resolveVariantFullMoviePackage(variantEntry: any): {
  fullPackageMaxDuration: string;
  fullPackageMaxDays: string;
  fullPackagePrice: string;
  fullMoviePricingId?: string;
} {
  if (variantEntry?.full_movie_price || variantEntry?.full_movie_hour || variantEntry?.full_movie_days) {
    return {
      fullPackageMaxDuration: String(variantEntry.full_movie_hour || ""),
      fullPackageMaxDays: String(variantEntry.full_movie_days || ""),
      fullPackagePrice: String(variantEntry.full_movie_price || ""),
    };
  }

  for (const entry of variantEntry?.pricing || variantEntry?.rate_types || []) {
    if (
      entry?.full_movie_price != null &&
      String(entry.full_movie_price).trim() !== ""
    ) {
      return {
        fullPackageMaxDuration: String(
          entry.full_movie_hour || entry.duration || "",
        ),
        fullPackageMaxDays: String(entry.full_movie_days || ""),
        fullPackagePrice: String(entry.full_movie_price),
        fullMoviePricingId: entry.id,
      };
    }
  }

  const entries = variantEntry?.pricing || variantEntry?.rate_types || [];

  for (const entry of entries) {
    if (!isMoviePackagePricingEntry(entry)) continue;
    return {
      fullPackageMaxDuration: String(
        entry.duration || entry.full_movie_hour || "",
      ),
      fullPackageMaxDays: String(entry.full_movie_days || ""),
      fullPackagePrice: String(
        resolveRateEntryPrice(entry) || entry.full_movie_price || "",
      ),
      fullMoviePricingId: entry.id,
    };
  }

  const priceRow = entries.find((entry: any) => isMixFullMoviePriceRow(entry));
  const durationRow = entries.find((entry: any) =>
    isMixFullMovieDurationRow(entry),
  );
  if (priceRow || durationRow) {
    return {
      fullPackageMaxDuration: String(
        durationRow?.duration || priceRow?.duration || "",
      ),
      fullPackageMaxDays: String(priceRow?.full_movie_days || durationRow?.full_movie_days || ""),
      fullPackagePrice: String(resolveRateEntryPrice(priceRow) || ""),
      fullMoviePricingId: priceRow?.id,
    };
  }

  return { fullPackageMaxDuration: "", fullPackageMaxDays: "", fullPackagePrice: "" };
}

/** Rate rows under a mix variant — API may return `pricing` or legacy `rates`. */
export function getVariantRateEntries(
  variantEntry: any,
  serviceRate?: any,
): any[] {
  if (!variantEntry) return [];

  const catalog = buildMixRateTypeCatalog(serviceRate);
  const pricing =
    Array.isArray(variantEntry.pricing) && variantEntry.pricing.length > 0
      ? variantEntry.pricing
      : variantEntry.rate_types;

  if (Array.isArray(pricing) && pricing.length > 0) {
    const ratePricing = pricing.filter(
      (entry: any) =>
        !isMixFullMoviePriceRow(entry) &&
        !isMixFullMovieDurationRow(entry) &&
        !(
          entry?.full_movie_price != null &&
          String(entry.full_movie_price).trim() !== "" &&
          !entry?.rate_type
        ),
    );
    const fallbackUnits = inferFallbackUnits(ratePricing.length, catalog);

    return ratePricing.map((entry: any, index: number) => ({
      id: entry.id,
      price: resolveRateEntryPrice(entry),
      rate_type: hydrateRateType(entry, index, catalog, fallbackUnits),
      rate_type_discount: entry.rate_type_discount || entry.discounts || [],
      duration: entry.duration,
    }));
  }

  return (variantEntry.rates || []).map((entry: any) => ({
    ...entry,
    rate_type:
      normalizeRateTypeObject(entry.rate_type) ||
      entry.rate_type,
  }));
}

/** Composite billing mode: `surround_5_1|per_minute` or `surround_5_1|movie_pkg`. */
export function buildMixBillingMode(
  variantCode: string,
  rateCode: string,
): string {
  return `${variantCode}|${rateCode}`;
}

export function parseMixBillingMode(billingMode: string): {
  variantCode: string;
  rateCode: string;
} | null {
  if (!billingMode.includes("|")) return null;
  const [variantCode, rateCode] = billingMode.split("|");
  if (!variantCode || !rateCode) return null;
  return { variantCode, rateCode };
}

export function findMixVariantEntry(
  serviceRate: any,
  variantCode: string,
): any | undefined {
  return serviceRate?.variant?.find(
    (entry: any) => resolveVariantCode(entry) === variantCode,
  );
}

/** Lowest display price for mix-only studios (grid cards, listings). */
export function getMixServiceDisplayPrice(serviceRate: any): number | null {
  if (!serviceRate?.variant?.length) return null;

  let minPrice: number | null = null;
  for (const variantEntry of serviceRate.variant) {
    for (const rate of getVariantRateEntries(variantEntry, serviceRate)) {
      const price = parseFloat(rate.price || "0");
      if (price > 0 && (minPrice === null || price < minPrice)) {
        minPrice = price;
      }
    }
    const moviePackage = resolveVariantFullMoviePackage(variantEntry);
    const moviePrice = parseFloat(moviePackage.fullPackagePrice || "0");
    if (moviePrice > 0 && (minPrice === null || moviePrice < minPrice)) {
      minPrice = moviePrice;
    }
  }
  return minPrice;
}
