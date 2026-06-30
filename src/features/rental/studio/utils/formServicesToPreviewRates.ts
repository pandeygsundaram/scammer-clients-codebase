import {
  resolveMixFormatVariantCode,
  resolveVariantCode,
} from "@/lib/rental/mixMastering";
import { serviceConfig } from "../config/addStudio";
import {
  DeliverableItem,
  DynamicFieldConfig,
  DynamicSuiteSection,
  ServicePricing,
  StudioType,
} from "../types/addStudio";

const RATE_TYPE_BY_UNIT: Record<
  string,
  { code: string; name: string; is_fixed?: boolean }
> = {
  hour: { code: "hourly_rate", name: "Hourly Rate" },
  day: { code: "day_shift", name: "Day Shift" },
  minute: { code: "per_minute", name: "Per Minute" },
  reel: { code: "per_reel", name: "Per Reel (<20MIN)" },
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
  const serviceCode = formKey;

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
        bundle_discount: format.fullPackageDiscount ? Number(format.fullPackageDiscount) : undefined,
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

    const existingHasRatePricing =
      Array.isArray(existingVariant.pricing) &&
      existingVariant.pricing.some(
        (entry: any) =>
          entry?.price &&
          !String(entry?.rate_type?.code || "").includes("movie"),
      );

    return {
      ...existingVariant,
      full_movie_price: existingHasRatePricing
        ? existingVariant.full_movie_price
        : patchVariant.full_movie_price || existingVariant.full_movie_price,
      full_movie_hour: existingHasRatePricing
        ? existingVariant.full_movie_hour
        : patchVariant.full_movie_hour || existingVariant.full_movie_hour,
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
  if (/di|color|colour|grad/.test(code) || /di|color|colour|grad/.test(name)) {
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
      if (allServices.mix_mastering?.enabled) continue;

      const variants = (section.nestedVariants ?? [])
        .filter((variant) => variant.enabled)
        .map((variant) => {
          const allocated = String(variant.allocatedValue ?? "").trim();
          const maxDuration = getFieldMetaValue(
            variant.fieldConfigs,
            variant.fields,
            /duration/,
            /max/,
          );
          return {
            variant: {
              code: resolveMixFormatVariantCode(variant),
              name: variant.name,
            },
            full_movie_price: allocated || undefined,
            full_movie_hour: maxDuration || undefined,
          };
        })
        .filter(
          (variant) =>
            variant.full_movie_price ||
            variant.full_movie_hour,
        );

      if (variants.length > 0) {
        upsertServiceRate(
          rates,
          "mix_mastering",
          suiteServiceLabel(studioType, "mix_mastering"),
          {
            variant: variants,
            full_movie_price: variants[0]?.full_movie_price,
            full_movie_hour: variants[0]?.full_movie_hour,
          },
        );
      }
      continue;
    }

    const allocated = String(section.allocatedValue ?? "").trim();
    if (!allocated) continue;

    let fullMovieHour: string | undefined;
    if (serviceCode === "voice_dialogue") {
      fullMovieHour =
        getFieldMetaValue(
          section.fieldConfigs,
          section.fields,
          /hour/,
          /included.?hour/,
        ) || "120";
    } else if (serviceCode === "song_recording") {
      fullMovieHour =
        getFieldMetaValue(
          section.fieldConfigs,
          section.fields,
          /song/,
          /number/,
        ) || "5";
    } else if (serviceCode === "editing") {
      fullMovieHour = getFieldMetaValue(
        section.fieldConfigs,
        section.fields,
        /hour/,
        /total/,
      );
    }

    upsertServiceRate(
      rates,
      serviceCode,
      suiteServiceLabel(studioType, serviceCode),
      {
        full_movie_price: allocated,
        full_movie_hour: fullMovieHour,
      },
    );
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
      upsertServiceRate(rates, "voice_dialogue", "Voice & Dialogue", {
        full_movie_price: config.dubbing.price,
        full_movie_hour: config.dubbing.includedHours || "120",
      });
    }
    if (config.soundDesign?.enabled && config.soundDesign.price) {
      upsertServiceRate(rates, "sound_design", "Sound Design", {
        full_movie_price: config.soundDesign.price,
      });
    }
    if (config.songRecording?.enabled && config.songRecording.price) {
      upsertServiceRate(rates, "song_recording", "Song Recording", {
        full_movie_price: config.songRecording.price,
        full_movie_hour: config.songRecording.songCount || "5",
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

  serviceConfig[studioType].forEach(({ key: formKey }) => {
    const service = services[formKey];
    if (!service?.enabled) return;

    if (service.rateType === "mix_master") {
      const mixRate = buildMixMasterServiceRate(service, studioType);
      if (mixRate) rates.push(mixRate);
      return;
    }

    if (formKey === "full_suite" || formKey === "full_suite_video") {
      const deliverables = buildDeliverables(service.deliverables);
      rates.push({
        service: {
          code: formKey,
          name: serviceLabel(studioType, formKey),
        },
        rates: [],
        full_movie_price: service.fullPackagePrice || undefined,
        full_movie_hour: service.fullPackageMaxDuration || undefined,
        service_deliverable: deliverables,
      });
      const usedSuiteSections = addFullSuiteRatesFromSuiteSections(
        rates,
        service,
        studioType,
        services,
      );
      if (!usedSuiteSections) {
        addFullSuiteComponentRates(rates, service, studioType, services);
      }
      return;
    }

    const standardRate = buildStandardServiceRate(formKey, service, studioType);
    if (standardRate) rates.push(standardRate);
  });

  return rates;
}
