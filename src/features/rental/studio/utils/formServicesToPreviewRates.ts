import {
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  resolveVariantCode,
} from "@/lib/rental/mixMastering";
import { serviceConfig } from "../config/addStudio";
import {
  DeliverableItem,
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
) {
  const trimmed = String(price ?? "").trim();
  if (!trimmed) return null;

  const meta = RATE_TYPE_BY_UNIT[unit];
  if (!meta) return null;

  return {
    id: `${serviceCode}-${meta.code}`,
    price: trimmed,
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
      const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[format.id];
      if (!variantCode) return null;

      const pricing = [
        buildRateEntry("minute", format.perMinuteRate, "mix_mastering"),
        buildRateEntry(
          "reel",
          format.perReelRate,
          "mix_mastering",
          format.volumeDiscountTiers,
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
      full_movie_price:
        patchVariant.full_movie_price ?? existingVariant.full_movie_price,
      full_movie_hour:
        patchVariant.full_movie_hour ?? existingVariant.full_movie_hour,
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
        full_movie_hour: patch.full_movie_hour ?? existing.full_movie_hour,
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

function addFullSuiteComponentRates(
  rates: any[],
  service: ServicePricing,
  studioType: StudioType,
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
    if (config.mixMaster?.enabled) {
      const variants = config.mixMaster.formats
        .filter((format) => format.enabled && format.price)
        .map((format) => {
          const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[format.id];
          if (!variantCode) return null;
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
      addFullSuiteComponentRates(rates, service, studioType);
      return;
    }

    const standardRate = buildStandardServiceRate(formKey, service, studioType);
    if (standardRate) rates.push(standardRate);
  });

  return rates;
}
