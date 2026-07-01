import {
  resolveMixFormatVariantCode,
  resolveVariantCode,
} from "@/lib/rental/mixMastering";
import { parseMoneyAmount } from "@/features/rental/studio/utils/deliverablePricing";
import { normalizeFormServiceKey } from "@/lib/rental/serviceRates";
import { serviceConfig } from "../config/addStudio";
import {
  DeliverableItem,
  DynamicFieldConfig,
  DynamicNestedVariant,
  DynamicSuiteSection,
  ServicePricing,
  StudioType,
} from "../types/addStudio";
import { resolveServiceByFormKey } from "./addStudio";

const RATE_TYPE_BY_UNIT: Record<
  string,
  { code: string; name: string; is_fixed?: boolean }
> = {
  hour: { code: "hourly_rate", name: "Hourly Rate" },
  day: { code: "day_shift", name: "Day Shift" },
  minute: { code: "per_minute", name: "Per Minute" },
  reel: { code: "per_reel", name: "Per Reel (MAX 20 MIN)" },
  movie: { code: "movie_pkg", name: "Full Movie Package", is_fixed: true },
};

type DiscountTier = {
  days?: string;
  quantity?: string;
  percentOff?: string;
};

function mapDiscounts(tiers: DiscountTier[] = []) {
  return tiers
    .map((tier, index) => ({
      id: `disc-${index}`,
      value: Number(tier.days ?? tier.quantity ?? 0),
      discount_percent: Number(tier.percentOff ?? 0),
    }))
    .filter((tier) => tier.value > 0 && tier.discount_percent > 0);
}

function buildDeliverables(deliverables: DeliverableItem[] = []) {
  return deliverables
    .filter((item) => item.heading || item.price)
    .map((item) => ({
      id: item.id,
      name: item.heading,
      description: item.description,
      price: item.price,
    }));
}

function buildRateEntry(
  unit: string,
  price: string | undefined,
  serviceCode: string,
  discounts?: DiscountTier[],
  duration?: string,
) {
  const trimmed = String(price ?? "").trim();
  if (!trimmed) return null;

  const meta = RATE_TYPE_BY_UNIT[unit];
  if (!meta) return null;

  return {
    id: `${serviceCode}-${meta.code}`,
    price: trimmed,
    ...(duration ? { duration } : {}),
    rate_type: {
      code: meta.code,
      name: meta.name,
      unit,
      service_code: serviceCode,
      is_fixed: meta.is_fixed,
    },
    rate_type_discount: mapDiscounts(discounts),
  };
}

function serviceLabel(studioType: StudioType, formKey: string): string {
  return (
    serviceConfig[studioType].find((item) => item.key === formKey)?.label ||
    formKey
  );
}

function buildStandardServiceRate(
  formKey: string,
  service: ServicePricing,
  studioType: StudioType,
) {
  const rates = [];
  const serviceCode = normalizeFormServiceKey(formKey) || formKey;

  if (service.rateType === "minute_reel") {
    const minuteRate = buildRateEntry(
      "minute",
      service.perMinuteRate,
      serviceCode,
    );
    const reelRate = buildRateEntry(
      "reel",
      service.perReelRate,
      serviceCode,
      service.volumeDiscountTiers,
    );
    if (minuteRate) rates.push(minuteRate);
    if (reelRate) rates.push(reelRate);
  } else {
    const hourlyRate = buildRateEntry("hour", service.hourlyRate, serviceCode);
    const dayRate = buildRateEntry(
      "day",
      service.dayShiftRate,
      serviceCode,
      service.volumeDiscountTiers,
    );
    if (hourlyRate) rates.push(hourlyRate);
    if (dayRate) rates.push(dayRate);
  }

  const hasContent =
    rates.length > 0 ||
    service.fullPackagePrice ||
    (service.deliverables?.length ?? 0) > 0;

  if (!hasContent) return null;

  return {
    service: { code: serviceCode, name: serviceLabel(studioType, formKey) },
    rates,
    full_movie_price: service.fullPackagePrice || undefined,
    full_movie_hour: service.fullPackageMaxDuration || undefined,
    bundle_discount: service.fullPackageDiscount ? Number(service.fullPackageDiscount) : undefined,
    service_deliverable: buildDeliverables(service.deliverables),
  };
}

function buildMixMasterServiceRate(
  service: ServicePricing,
  studioType: StudioType,
) {
  const enabledFormats =
    service.mixFormats?.filter((format) => format.enabled) || [];

  const variants = enabledFormats
    .map((format) => {
      const variantCode = resolveMixFormatVariantCode(format);

      const pricing = [
        buildRateEntry("hour", format.hourlyRate, "mix_mastering"),
        buildRateEntry("day", format.dayShiftRate, "mix_mastering"),
        buildRateEntry("minute", format.perMinuteRate, "mix_mastering"),
        buildRateEntry(
          "reel",
          format.perReelRate,
          "mix_mastering",
          format.volumeDiscountTiers,
        ),
        buildRateEntry(
          "movie",
          format.fullPackagePrice,
          "mix_mastering",
          undefined,
          format.fullPackageMaxDuration || undefined,
        ),
      ].filter(Boolean);

      if (
        pricing.length === 0 &&
        !format.fullPackagePrice &&
        !(format.deliverables?.length ?? 0)
      ) {
        return null;
      }

      return {
        variant: { code: variantCode, name: format.label },
        pricing,
        full_movie_price: format.fullPackagePrice || undefined,
        full_movie_hour: format.fullPackageMaxDuration || undefined,
        bundle_discount:
          format.fullPackageDiscount != null &&
          String(format.fullPackageDiscount).trim() !== ""
            ? Number(format.fullPackageDiscount)
            : undefined,
        service_deliverable: buildDeliverables(format.deliverables),
      };
    })
    .filter(Boolean);

  if (variants.length === 0) return null;

  return {
    service: {
      code: "mix_mastering",
      name: serviceLabel(studioType, "mix_mastering"),
    },
    variant: variants,
  };
}

function mergeMixVariants(existingVariants: any[], patchVariants: any[]) {
  const merged = existingVariants.map((existingVariant) => {
    const existingCode = resolveVariantCode(existingVariant);
    const patchVariant = patchVariants.find(
      (entry) => resolveVariantCode(entry) === existingCode,
    );
    if (!patchVariant) return existingVariant;

    return {
      ...existingVariant,
      ...patchVariant,
      variant: patchVariant.variant || existingVariant.variant,
      allocated_value:
        patchVariant.allocated_value ??
        patchVariant.price ??
        existingVariant.allocated_value,
      price:
        patchVariant.price ??
        patchVariant.allocated_value ??
        existingVariant.price,
      full_movie_price:
        patchVariant.full_movie_price ??
        patchVariant.allocated_value ??
        existingVariant.full_movie_price,
      full_movie_hour:
        patchVariant.full_movie_hour ?? existingVariant.full_movie_hour,
      bundle_discount:
        patchVariant.bundle_discount ?? existingVariant.bundle_discount,
      meta_data: {
        ...(existingVariant.meta_data || {}),
        ...(patchVariant.meta_data || {}),
      },
    };
  });

  for (const patchVariant of patchVariants) {
    const patchCode = resolveVariantCode(patchVariant);
    if (
      patchCode &&
      !merged.some((entry) => resolveVariantCode(entry) === patchCode)
    ) {
      merged.push(patchVariant);
    }
  }

  return merged;
}

function upsertServiceRate(
  rates: any[],
  code: string,
  name: string,
  patch: Record<string, unknown>,
) {
  const index = rates.findIndex(
    (entry) =>
      entry?.service?.code === code ||
      entry?.rates?.[0]?.rate_type?.service_code === code,
  );

  if (index >= 0) {
    const existing = rates[index];
    const patchVariants = patch.variant as any[] | undefined;
    const existingVariants = existing.variant as any[] | undefined;

    if (
      patchVariants?.length &&
      existingVariants?.length &&
      existingVariants.some(
        (entry) => Array.isArray(entry.pricing) && entry.pricing.length > 0,
      )
    ) {
      rates[index] = {
        ...existing,
        variant: mergeMixVariants(existingVariants, patchVariants),
      };
      return;
    }

    if (
      patch.full_movie_price &&
      !patchVariants?.length &&
      !Array.isArray(patch.rates)
    ) {
      rates[index] = {
        ...existing,
        full_movie_price: patch.full_movie_price,
        full_movie_hour: patch.full_movie_hour || existing.full_movie_hour,
      };
      return;
    }

    rates[index] = { ...existing, ...patch };
    return;
  }

  rates.push({
    service: { code, name },
    rates: [],
    ...patch,
  });
}

function getFieldMetaValue(
  fieldConfigs: DynamicFieldConfig[],
  fields: Record<string, string>,
  ...patterns: RegExp[]
): string {
  for (const config of fieldConfigs) {
    if (
      patterns.some(
        (pattern) => pattern.test(config.name) || pattern.test(config.label),
      )
    ) {
      const value = fields[config.name];
      if (value != null && String(value).trim()) return String(value);
    }
  }
  return "";
}

function resolveSuiteSectionServiceCode(
  section: DynamicSuiteSection,
): string | null {
  const code = (section.code || "").toLowerCase();
  const name = (section.name || "").toLowerCase();

  if (/dubbing|voice|dialogue|adr/.test(code) || /dubbing|voice|dialogue/.test(name)) {
    return "voice_dialogue";
  }
  if (/song/.test(code) || /song/.test(name)) return "song_recording";
  if (/sound|sfx|design/.test(code) || /sound/.test(name)) return "sound_design";
  if (/mix|master/.test(code) || /mix|master/.test(name)) return "mix_mastering";
  if (/offline|edit/.test(code) || /offline|edit/.test(name)) return "editing";
  if (
    (/color|colour|colourist|grad/.test(code) || /color|colour|colourist|grad/.test(name)) &&
    !/offline/.test(code) &&
    !/offline/.test(name)
  ) {
    return "di_colourist";
  }
  if (/\bdi\b|di&|di_/.test(code) || /\bdi\b|di&/.test(name)) {
    return "di_colourist";
  }
  return null;
}

const SUITE_SERVICE_LABELS: Record<string, string> = {
  song_recording: "Song Recording",
  voice_dialogue: "Voice & Dialogue",
  sound_design: "Sound Design",
  mix_mastering: "Mix & Mastering",
  editing: "Editing Suite",
  di_colourist: "DI & Color Grading",
};

function suiteServiceLabel(
  studioType: StudioType,
  serviceCode: string,
): string {
  return (
    SUITE_SERVICE_LABELS[serviceCode] ||
    serviceLabel(studioType, serviceCode)
  );
}

function buildMetaDataFromFields(
  fieldConfigs: DynamicFieldConfig[],
  fields: Record<string, string>,
): Record<string, string> {
  const meta: Record<string, string> = {};
  for (const config of fieldConfigs) {
    const value = fields[config.name];
    if (value != null && String(value).trim()) {
      meta[config.label] = String(value);
    }
  }
  return meta;
}

function buildPreviewNestedMixVariant(variant: DynamicNestedVariant) {
  const allocatedAmount = parseMoneyAmount(variant.allocatedValue);
  const maxDuration = getFieldMetaValue(
    variant.fieldConfigs ?? [],
    variant.fields ?? {},
    /duration/,
    /max/,
  );
  const metaData = buildMetaDataFromFields(
    variant.fieldConfigs ?? [],
    variant.fields ?? {},
  );

  if (allocatedAmount <= 0 && !maxDuration && Object.keys(metaData).length === 0) {
    return null;
  }

  const allocated =
    allocatedAmount > 0 ? String(allocatedAmount) : undefined;

  return {
    variant: {
      id: variant.id,
      code: resolveMixFormatVariantCode(variant),
      name: variant.name,
    },
    allocated_value: allocated,
    price: allocated,
    full_movie_price: allocated,
    full_movie_hour: maxDuration || undefined,
    meta_data: metaData,
  };
}

/** Mirror API `full_suite.rates[]` rows from dynamic suite sections (producer shape). */
function buildFullSuiteRatesFromSections(
  service: ServicePricing,
): any[] {
  const rows: any[] = [];

  for (const section of service.suiteSections ?? []) {
    if (!section.enabled || !section.rateTypeId) continue;

    const allocatedAmount = parseMoneyAmount(section.allocatedValue);
    const nestedVariants = (section.nestedVariants ?? [])
      .filter((variant) => variant.enabled)
      .map(buildPreviewNestedMixVariant)
      .filter(Boolean);

    const metaData = buildMetaDataFromFields(
      section.fieldConfigs ?? [],
      section.fields ?? {},
    );

    if (allocatedAmount <= 0 && nestedVariants.length === 0) {
      continue;
    }

    const allocated =
      allocatedAmount > 0 ? String(allocatedAmount) : undefined;

    rows.push({
      rate_type: {
        id: section.rateTypeId,
        code: section.code,
        name: section.name,
        is_fixed: true,
      },
      allocated_value: allocated,
      price: allocated,
      meta_data: metaData,
      ...(nestedVariants.length > 0 ? { variant: nestedVariants } : {}),
    });
  }

  return rows;
}

/** Build full-suite bundle line items from dynamic suiteSections. */
function addFullSuiteRatesFromSuiteSections(
  rates: any[],
  service: ServicePricing,
  studioType: StudioType,
  allServices: Record<string, ServicePricing>,
): boolean {
  const sections = (service.suiteSections ?? []).filter(
    (section) => section.enabled,
  );
  if (sections.length === 0) return false;

  for (const section of sections) {
    const serviceCode = resolveSuiteSectionServiceCode(section);
    if (!serviceCode) continue;

    if (serviceCode === "mix_mastering") {
      const variants = (section.nestedVariants ?? [])
        .filter((variant) => variant.enabled)
        .map(buildPreviewNestedMixVariant)
        .filter(Boolean);

      if (variants.length > 0) {
        upsertServiceRate(
          rates,
          "mix_mastering",
          suiteServiceLabel(studioType, "mix_mastering"),
          { variant: variants },
        );
      }
      continue;
    }

    const allocated = String(section.allocatedValue ?? "").trim();
    if (!allocated) continue;

    let fullMovieHour: string | undefined;
    if (serviceCode === "voice_dialogue") {
      fullMovieHour = getFieldMetaValue(
        section.fieldConfigs,
        section.fields,
        /hour/,
        /included.?hour/,
      );
    } else if (serviceCode === "song_recording") {
      fullMovieHour = getFieldMetaValue(
        section.fieldConfigs,
        section.fields,
        /song/,
        /number/,
      );
    } else if (serviceCode === "editing") {
      fullMovieHour = getFieldMetaValue(
        section.fieldConfigs,
        section.fields,
        /hour/,
        /total/,
      );
    }

    upsertServiceRate(rates, serviceCode, suiteServiceLabel(studioType, serviceCode), {
      full_movie_price: allocated,
      full_movie_hour: fullMovieHour,
    });
  }

  return true;
}

function addFullSuiteComponentRates(
  rates: any[],
  service: ServicePricing,
  studioType: StudioType,
  allServices: Record<string, ServicePricing>,
) {
  const config = service.fullSuiteConfig;
  if (!config) return;

  if (studioType === "Audio") {
    if (config.dubbing?.enabled && config.dubbing.price) {
      const includedHours = String(config.dubbing.includedHours ?? "").trim();
      upsertServiceRate(rates, "voice_dialogue", "Voice & Dialogue", {
        full_movie_price: config.dubbing.price,
        ...(includedHours ? { full_movie_hour: includedHours } : {}),
      });
    }
    if (config.soundDesign?.enabled && config.soundDesign.price) {
      upsertServiceRate(rates, "sound_design", "Sound Design", {
        full_movie_price: config.soundDesign.price,
      });
    }
    if (config.songRecording?.enabled && config.songRecording.price) {
      const songCount = String(config.songRecording.songCount ?? "").trim();
      upsertServiceRate(rates, "song_recording", "Song Recording", {
        full_movie_price: config.songRecording.price,
        ...(songCount ? { full_movie_hour: songCount } : {}),
      });
    }
    if (config.mixMaster?.enabled && !allServices.mix_mastering?.enabled) {
      const variants = config.mixMaster.formats
        .filter((format) => format.enabled && format.price)
        .map((format) => {
          const variantCode = resolveMixFormatVariantCode(format);
          return {
            variant: { code: variantCode, name: format.label },
            full_movie_price: format.price,
            full_movie_hour: format.maxMinutes || undefined,
          };
        })
        .filter(Boolean);

      if (variants.length > 0) {
        upsertServiceRate(rates, "mix_mastering", "Mix & Mastering", {
          variant: variants,
          full_movie_price: variants[0]?.full_movie_price,
          full_movie_hour: variants[0]?.full_movie_hour,
        });
      }
    }
  } else {
    if (config.offlineEditing?.enabled && config.offlineEditing.price) {
      upsertServiceRate(rates, "editing", "Editing Suite", {
        full_movie_price: config.offlineEditing.price,
        full_movie_hour: config.offlineEditing.totalHours || undefined,
      });
    }
    if (config.diColorGrading?.enabled && config.diColorGrading.price) {
      upsertServiceRate(rates, "di_colourist", "DI & Color Grading", {
        full_movie_price: config.diColorGrading.price,
      });
    }
  }
}

/** Convert add-studio form services into producer-side `service_rates` shape. */
export function formServicesToPreviewRates(
  services: Record<string, ServicePricing>,
  studioType: StudioType,
): any[] {
  const rates: any[] = [];
  const keysToProcess = new Set<string>(
    serviceConfig[studioType].map((entry) => entry.key),
  );

  for (const [key, service] of Object.entries(services)) {
    if (service?.enabled) {
      keysToProcess.add(normalizeFormServiceKey(key) || key);
    }
  }

  for (const formKey of keysToProcess) {
    const service = resolveServiceByFormKey(services, formKey);
    if (!service?.enabled) continue;

    if (service.rateType === "mix_master") {
      const mixRate = buildMixMasterServiceRate(service, studioType);
      if (mixRate) rates.push(mixRate);
      continue;
    }

    if (formKey === "full_suite" || formKey === "full_suite_video") {
      const deliverables = buildDeliverables(service.deliverables);
      const suiteRates = buildFullSuiteRatesFromSections(service);

      rates.push({
        service: {
          code: formKey,
          name: serviceLabel(studioType, formKey),
        },
        rates: suiteRates,
        full_movie_price: service.fullPackagePrice || undefined,
        full_movie_hour: service.fullPackageMaxDuration || undefined,
        bundle_discount: service.fullPackageDiscount
          ? Number(service.fullPackageDiscount)
          : undefined,
        service_deliverable: deliverables,
      });

      if (suiteRates.length === 0) {
        addFullSuiteComponentRates(rates, service, studioType, services);
      }
      continue;
    }

    const standardRate = buildStandardServiceRate(formKey, service, studioType);
    if (standardRate) rates.push(standardRate);
  }

  return rates;
}
