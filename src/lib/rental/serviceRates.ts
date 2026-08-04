/** Map backend service codes to add-studio form keys. */
import {
  buildMixBillingMode,
  filterMixVariantDisplayRates,
  getVariantRateEntries,
  resolveVariantCode,
} from "@/lib/rental/mixMastering";

const VIDEO_STUDIO_SERVICE_ORDER = [
  "editing",
  "di_colourist",
  "full_suite_video",
] as const;

const AUDIO_STUDIO_SERVICE_ORDER = [
  "voice_dialogue",
  "sound_design",
  "mix_mastering",
  "full_suite",
] as const;

export function getStudioServiceOrder(categoryCode?: string): string[] {
  if (categoryCode === "video_studio") {
    return [...VIDEO_STUDIO_SERVICE_ORDER];
  }
  if (categoryCode === "audio_studio") {
    return [...AUDIO_STUDIO_SERVICE_ORDER];
  }
  return [];
}

/** Default billing mode for a service_rate row (incl. package-only orphans). */
export function resolveDefaultBillingMode(
  serviceRate: any,
  serviceCode?: string,
): string {
  if (serviceCode === "mix_mastering" && serviceRate?.variant?.length) {
    const firstVariant = serviceRate.variant[0];
    const variantCode = resolveVariantCode(firstVariant);
    const firstRateCode = filterMixVariantDisplayRates(
      getVariantRateEntries(firstVariant, serviceRate),
    )[0]?.rate_type?.code;
    if (variantCode && firstRateCode) {
      return buildMixBillingMode(variantCode, firstRateCode);
    }
  }

  const firstRateCode = serviceRate?.rates?.[0]?.rate_type?.code;
  if (firstRateCode) return firstRateCode;

  if (parseFloat(String(serviceRate?.full_movie_price || "0")) > 0) {
    return "movie_pkg";
  }

  return "";
}

export function orderServiceRatesByStudioType(
  serviceRates: any[],
  categoryCode?: string,
): any[] {
  const order = getStudioServiceOrder(categoryCode);
  if (!order.length) return serviceRates;

  const byCode = new Map<string, any>();
  for (const serviceRate of serviceRates) {
    const code = resolveServiceRateCode(serviceRate);
    if (code && !byCode.has(code)) {
      byCode.set(code, serviceRate);
    }
  }

  return order.map((code) => byCode.get(code)).filter(Boolean);
}

export function pickBestServiceRatesInOrder(
  serviceRates: any[],
  categoryCode?: string,
): any[] {
  return orderServiceRatesByStudioType(
    pickBestServiceRates(serviceRates),
    categoryCode,
  );
}

export function normalizeFormServiceKey(code?: string): string | undefined {
  if (!code) return undefined;
  const normalized = code.toLowerCase().trim();
  const map: Record<string, string> = {
    dubbing: "voice_dialogue",
    voice_dialogue: "voice_dialogue",
    sfx: "sound_design",
    sound_design: "sound_design",
    mixing: "mix_mastering",
    mix_mastering: "mix_mastering",
    di: "di_colourist",
    di_colourist: "di_colourist",
    di_colorist: "di_colourist",
    di_color: "di_colourist",
    colorist: "di_colourist",
    vfx: "full_suite_video",
    full_suite_video: "full_suite_video",
    full_suite: "full_suite",
    editing: "editing",
    song_recording: "song_recording",
  };
  return map[normalized] || normalized;
}

/** Whether a service key represents a full-suite bundle (audio, video, or VFX). */
export function isFullSuiteServiceType(code?: string): boolean {
  if (!code) return false;
  const normalized = (normalizeFormServiceKey(code) || code).toLowerCase();
  return (
    normalized === "full_suite" ||
    normalized === "full_suite_video" ||
    normalized === "fullpipeline"
  );
}

export function isEmptyServiceRateShell(serviceRate: any): boolean {
  return (
    (!serviceRate?.rates || serviceRate.rates.length === 0) &&
    (!serviceRate?.variant || serviceRate.variant.length === 0) &&
    (!serviceRate?.service_deliverable || serviceRate.service_deliverable.length === 0) &&
    !serviceRate?.full_movie_price &&
    !serviceRate?.full_movie_hour
  );
}

export function isPackageOnlyServiceRate(serviceRate: any): boolean {
  return Boolean(
    serviceRate?.full_movie_price &&
      (serviceRate?.service_deliverable?.length || 0) > 0 &&
      (!serviceRate?.rates || serviceRate.rates.length === 0) &&
      (!serviceRate?.variant || serviceRate.variant.length === 0),
  );
}

/** Resolve a service code when the API returns service: null on service_rates. */
export function resolveServiceRateCode(serviceRate: any): string | undefined {
  if (serviceRate?.service?.code) {
    const normalized = normalizeFormServiceKey(serviceRate.service.code);

    // Mis-assigned package-only rows are sometimes saved under the editing service id.
    if (normalized === "editing" && isPackageOnlyServiceRate(serviceRate)) {
      return "di_colourist";
    }

    return normalized;
  }

  if (serviceRate?.variant?.length > 0) {
    return "mix_mastering";
  }

  for (const rate of serviceRate?.rates || []) {
    if (rate?.rate_type?.service_code) {
      return normalizeFormServiceKey(rate.rate_type.service_code);
    }
  }

  for (const variantEntry of serviceRate?.variant || []) {
    for (const rate of getVariantRateEntries(variantEntry, serviceRate)) {
      if (rate?.rate_type?.service_code) {
        return normalizeFormServiceKey(rate.rate_type.service_code);
      }
    }
  }

  return undefined;
}

function inferServiceKeyFromDeliverables(deliverables: any[]): string | undefined {
  if (!deliverables || deliverables.length === 0) return undefined;

  const counts: Record<string, number> = {
    voice_dialogue: 0,
    sound_design: 0,
    mix_mastering: 0,
    full_suite: 0,
    editing: 0,
    di_colourist: 0,
  };

  const codeMap: Record<string, string> = {
    raw_mono_wav: "voice_dialogue",
    combined_mix: "voice_dialogue",
    sync_session: "voice_dialogue",
    foley_stems: "sound_design",
    sfx_stems: "sound_design",
    combined_sfx_mix: "sound_design",
    sync_sfx_session: "sound_design",
    stereo_master: "mix_mastering",
    surround_51: "mix_mastering",
    surround_71: "mix_mastering",
    atmos: "mix_mastering",
    digital: "mix_mastering",
    dts: "mix_mastering",
    dcp_master: "full_suite",
    ott_master: "full_suite",
    prores_master: "full_suite",
    stems_delivery: "full_suite",
    ref_copy: "full_suite",
  };

  for (const deliv of deliverables) {
    const code = (deliv.code || deliv.id || "").toLowerCase();
    const name = (deliv.name || "").toLowerCase();

    if (codeMap[code]) {
      counts[codeMap[code]] += 2;
    } else {
      if (/raw mono|combined mix|sync session|dialogue|dubbing|voice/.test(name) || /raw_mono|combined_mix|sync_session|dialogue|dubbing|voice/.test(code)) {
        counts.voice_dialogue += 1;
      }
      if (/foley|sfx|sound design|sound_design/.test(name) || /foley|sfx|sound_design/.test(code)) {
        counts.sound_design += 1;
      }
      if (/stereo master|surround|5\.1|7\.1|atmos|digital master|dts|mix_mastering|mixing/.test(name) || /stereo_master|surround|5\.1|7\.1|atmos|digital_master|dts|mix_mastering|mixing/.test(code)) {
        counts.mix_mastering += 1;
      }
      if (/dcp|ott|prores|stems delivery|reference copy|full suite|full_suite/.test(name) || /dcp|ott|prores|stems_delivery|ref_copy|full_suite/.test(code)) {
        counts.full_suite += 1;
      }
      if (/edit|offline|cut|sequence/.test(name) || /edit|offline|cut|sequence/.test(code)) {
        counts.editing += 1;
      }
      if (/colour|color|grade|grading|di|luts/.test(name) || /colour|color|grade|grading|di|luts/.test(code)) {
        counts.di_colourist += 1;
      }
    }
  }

  let bestKey: string | undefined = undefined;
  let maxCount = 0;
  for (const [key, val] of Object.entries(counts)) {
    if (val > maxCount) {
      maxCount = val;
      bestKey = key;
    }
  }

  return bestKey;
}

/** Guess orphan package-only rows (service: null) for audio/video studios. */
export function inferOrphanServiceFormKey(
  serviceRate: any,
  categoryCode?: string,
): string | undefined {
  if (isEmptyServiceRateShell(serviceRate)) {
    return undefined;
  }

  if (isPackageOnlyServiceRate(serviceRate)) {
    const inferredFromDeliv = inferServiceKeyFromDeliverables(serviceRate.service_deliverable);
    if (inferredFromDeliv) {
      return inferredFromDeliv;
    }

    if (categoryCode === "video_studio") {
      const deliverableCount = serviceRate?.service_deliverable?.length || 0;
      if (deliverableCount >= 2) return "full_suite_video";
      return "di_colourist";
    }
    return "full_suite";
  }

  return undefined;
}

/** Collect enabled service form keys from API service_rates. */
export function collectEnabledServiceKeys(
  serviceRates: any[] | undefined,
  categoryCode?: string,
): string[] {
  if (!serviceRates?.length) return [];

  const keys = new Set<string>();
  const assignedIds = new Set<string>();

  for (const serviceRate of serviceRates) {
    const serviceCode = serviceRate?.service?.code
      ? normalizeFormServiceKey(serviceRate.service.code)
      : undefined;
    if (serviceCode) {
      keys.add(serviceCode);
      if (serviceRate?.id) assignedIds.add(serviceRate.id);
    }
  }

  for (const serviceRate of pickBestServiceRates(serviceRates)) {
    const code = resolveServiceRateCode(serviceRate);
    if (code) {
      keys.add(code);
      if (serviceRate?.id) assignedIds.add(serviceRate.id);
    }
  }

  const pendingOrphans = serviceRates
    .filter((sr) => !assignedIds.has(sr.id) && !resolveServiceRateCode(sr))
    .filter((sr) => !isEmptyServiceRateShell(sr))
    .sort(
      (a, b) =>
        parseFloat(String(a.full_movie_price || "0")) -
        parseFloat(String(b.full_movie_price || "0")),
    );

  for (const orphan of pendingOrphans) {
    const inferred = inferOrphanServiceFormKey(orphan, categoryCode);
    if (inferred) keys.add(inferred);
  }

  return getStudioServiceOrder(categoryCode).filter((key) => keys.has(key));
}

export function formServiceKeyToLabel(code: string): string {
  const labels: Record<string, string> = {
    voice_dialogue: "Voice & Dialogue",
    sound_design: "Sound Design",
    mix_mastering: "Mix & Mastering",
    full_suite: "Full Suite",
    editing: "Editing",
    di_colourist: "DI & Color Grading",
    full_suite_video: "Full Suite Studio",
    song_recording: "Song Recording",
  };
  return labels[code] || code;
}

function scoreServiceRate(serviceRate: any, code: string): number {
  let score = 0;

  if (normalizeFormServiceKey(serviceRate?.service?.code) === code) score += 100;

  const rates = serviceRate?.rates || [];
  if (
    rates.length > 0 &&
    rates.every(
      (rate: any) => normalizeFormServiceKey(rate?.rate_type?.service_code) === code,
    )
  ) {
    score += 50;
  }

  score += rates.length;
  score += serviceRate?.service_deliverable?.length || 0;

  const variants = serviceRate?.variant || [];
  score += variants.length * 50;
  variants.forEach((variantEntry: any) => {
    score += getVariantRateEntries(variantEntry, serviceRate).length * 5;
    score += (variantEntry?.service_deliverable?.length || 0) * 2;
    if (variantEntry?.full_movie_price) score += 10;
  });

  return score;
}

/** Pick the best service_rate per service when the API returns duplicates. */
export function pickBestServiceRates(serviceRates: any[]): any[] {
  const grouped = new Map<string, { serviceRate: any; index: number }[]>();

  serviceRates.forEach((serviceRate, index) => {
    const code = resolveServiceRateCode(serviceRate);
    if (!code) return;

    const formKey = normalizeFormServiceKey(code) || code;
    if (!grouped.has(formKey)) grouped.set(formKey, []);
    grouped.get(formKey)!.push({ serviceRate, index });
  });

  return Array.from(grouped.entries()).map(([code, entries]) =>
    entries.reduce((best, current) => {
      const bestScore = scoreServiceRate(best.serviceRate, code);
      const currentScore = scoreServiceRate(current.serviceRate, code);

      if (currentScore > bestScore) return current;
      if (currentScore === bestScore && current.index > best.index) {
        return current;
      }
      return best;
    }).serviceRate,
  );
}

export function findServiceRate(
  serviceRates: any[] | undefined,
  code: string,
): any | undefined {
  if (!serviceRates?.length) return undefined;

  const formKey = normalizeFormServiceKey(code) || code;
  const matches = serviceRates.filter(
    (serviceRate) => resolveServiceRateCode(serviceRate) === formKey,
  );

  if (matches.length === 0) return undefined;
  if (matches.length === 1) return matches[0];

  return pickBestServiceRates(matches).find(
    (serviceRate) => resolveServiceRateCode(serviceRate) === formKey,
  );
}

/** Map studio subtype labels (from rental_item.services) to form service keys. */
export function studioServiceLabelToFormKey(label: string): string | undefined {
  const lower = label.toLowerCase().trim();
  if (/di|colourist|colorist|color grading|colour grading/.test(lower)) {
    return "di_colourist";
  }
  if (/^editing$|\bediting\b|offline edit/.test(lower)) return "editing";
  if (/full.*suite|full suite studio/.test(lower)) return "full_suite_video";
  if (/voice|dialogue|dubbing/.test(lower)) return "voice_dialogue";
  if (/sound design|sfx/.test(lower)) return "sound_design";
  if (/mix|master/.test(lower)) return "mix_mastering";
  if (/full suite/.test(lower)) return "full_suite";
  return normalizeFormServiceKey(lower.replace(/\s+/g, "_"));
}

export function isVideoStudioAssets(assetsDetails: any): boolean {
  return assetsDetails?.rental_item?.category?.code === "video_studio";
}

export function getEnabledStudioServiceLabels(assetsDetails: any): string[] {
  const labels = new Set<string>();
  const categoryCode = assetsDetails?.rental_item?.category?.code;

  const append = (value: unknown) => {
    if (typeof value === "string" && value.trim()) {
      labels.add(value.trim());
      return;
    }
    if (value && typeof value === "object") {
      const name = (value as { name?: string; code?: string }).name;
      const code = (value as { name?: string; code?: string }).code;
      if (name?.trim()) labels.add(name.trim());
      else if (code?.trim()) labels.add(code.trim());
    }
  };

  for (const source of [
    assetsDetails?.rental_item?.services,
    assetsDetails?.rental_item?.sub_types,
    assetsDetails?.tags,
  ]) {
    if (!Array.isArray(source)) continue;
    source.forEach(append);
  }

  for (const serviceRate of assetsDetails?.service_rates || []) {
    if (serviceRate?.service?.name) {
      labels.add(serviceRate.service.name);
    }
    const code = resolveServiceRateCode(serviceRate);
    if (code) {
      labels.add(formServiceKeyToLabel(code));
    }
  }

  for (const key of collectEnabledServiceKeys(
    assetsDetails?.service_rates,
    categoryCode,
  )) {
    labels.add(formServiceKeyToLabel(key));
  }

  return Array.from(labels);
}

function scoreOrphanForService(orphan: any, formKey: string): number {
  let score = 0;
  const rateCount = orphan?.rates?.length || 0;
  score += rateCount * 100;

  const moviePrice = parseFloat(String(orphan?.full_movie_price || "0"));

  if (formKey === "mix_mastering") {
    if (isEmptyServiceRateShell(orphan)) score += 400;
    if (orphan?.variant?.length) score += 800;
  }

  if (formKey === "di_colourist") {
    if (
      orphan?.rates?.some((rate: any) =>
        ["minute", "min", "reel"].includes(rate?.rate_type?.unit),
      )
    ) {
      score += 300;
    }
    score -= Math.min(moviePrice / 1000, 100);
  }

  if (formKey === "full_suite_video" || formKey === "full_suite") {
    score += moviePrice / 100;
  }

  if (formKey === "editing") {
    if (orphan?.rates?.some((rate: any) => rate?.rate_type?.unit === "hour")) {
      score += 300;
    }
  }

  return score;
}

/**
 * Attach synthetic service codes to orphan service_rates (service: null) so
 * producer UI can show all enabled studio services after a partial save.
 */
export function resolveDisplayServiceRates(
  serviceRates: any[] | undefined,
  enabledServiceLabels?: string[],
  categoryCode?: string,
): any[] {
  if (!serviceRates?.length) return [];
  const labels = enabledServiceLabels?.filter(Boolean) ?? [];

  const enriched = serviceRates.map((sr) => ({ ...sr }));

  const covered = new Set(
    pickBestServiceRates(enriched)
      .map((sr) => resolveServiceRateCode(sr))
      .filter(Boolean),
  );

  const serviceOrder = getStudioServiceOrder(categoryCode);
  const enabledKeys = new Set<string>();

  labels
    .map(studioServiceLabelToFormKey)
    .filter((key): key is string => Boolean(key))
    .forEach((key) => enabledKeys.add(key));

  collectEnabledServiceKeys(enriched, categoryCode).forEach((key) =>
    enabledKeys.add(key),
  );

  const missingKeys = serviceOrder.filter(
    (key) => !covered.has(key) && enabledKeys.has(key),
  );

  if (!missingKeys.length) return enriched;

  const unclaimedOrphans = enriched.filter((sr) => !resolveServiceRateCode(sr));
  const usedOrphanIds = new Set<string>();

  for (const formKey of missingKeys) {
    const candidates = unclaimedOrphans.filter((sr) => !usedOrphanIds.has(sr.id));
    const orphan = candidates.sort(
      (a, b) => scoreOrphanForService(b, formKey) - scoreOrphanForService(a, formKey),
    )[0];
    if (!orphan) break;

    const label =
      labels.find((entry) => studioServiceLabelToFormKey(entry) === formKey) ||
      formKey;

    const idx = enriched.findIndex((sr) => sr.id === orphan.id);
    if (idx >= 0) {
      enriched[idx] = {
        ...orphan,
        service: {
          ...(orphan.service || {}),
          code: formKey,
          name: label,
        },
      };
      usedOrphanIds.add(orphan.id);
    }
  }

  return enriched;
}

/** Enrich orphans, dedupe, and return service_rates in studio tab order. */
export function getStudioDisplayServiceRates(assetsDetails: any): any[] {
  if (assetsDetails?.equipment_pricing?.length) {
    const discounts = (assetsDetails.duration_discount || []).map((d: any) => ({
      id: d.id,
      discount_percent: Number(d.discount_percent ?? d.percentOff ?? 0),
      value: Number(d.value ?? d.days ?? 0),
    }));

    const rates = assetsDetails.equipment_pricing.map((p: any) => {
      const rateTypeName = typeof p.rate_type === "object" ? p.rate_type?.name : p.rate_type;
      const rateTypeCode = typeof p.rate_type === "object" ? p.rate_type?.code : undefined;

      const isMoviePkgCode =
        rateTypeCode === "movie_package" ||
        rateTypeCode === "movie_pkg" ||
        rateTypeCode === "movie_package_lenss" ||
        rateTypeCode === "full-schedule" ||
        rateTypeCode === "full_schedule" ||
        rateTypeCode === "complete_movie_package" ||
        (typeof rateTypeCode === "string" &&
          (rateTypeCode.startsWith("movie_package") ||
            rateTypeCode.startsWith("full-schedule") ||
            rateTypeCode.startsWith("full_schedule"))) ||
        rateTypeName === "Movie Package" ||
        rateTypeName === "Complete Movie Package" ||
        rateTypeName === "Full Schedule";

      const code =
        rateTypeCode === "daily_rental" || rateTypeCode === "daily_rate" || rateTypeName === "Daily Rental" || rateTypeName === "Daily Rate"
          ? "daily_rental"
          : isMoviePkgCode
          ? "movie_pkg"
          : rateTypeCode === "replacement_value" || rateTypeName === "Replacement Value"
          ? "replacement_value"
          : String(rateTypeCode || rateTypeName || "").toLowerCase().replace(/\s+/g, "_");

      const isFixed = code === "movie_pkg" || code === "replacement_value";

      return {
        id: p.id,
        price: p.price,
        duration: p.duration,
        rate_type_discount: code === "daily_rental" ? discounts : [],
        rate_type: {
          code,
          name: rateTypeName || "",
          unit: code === "daily_rental" ? "day" : isFixed ? "fixed" : "day",
          is_fixed: isFixed,
        },
      };
    });

    const movieRate = assetsDetails.equipment_pricing.find((p: any) => {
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

    return [
      {
        id: "equipment_rental_service",
        service: {
          code: "equipment_rental",
          name: "Equipment Rental",
        },
        rates: rates.filter((r: any) => r.rate_type.code !== "movie_pkg"),
        full_movie_price: movieRate ? movieRate.price : "0",
        discount: discounts,
      },
    ];
  }

  if (!assetsDetails?.service_rates?.length) return [];

  const enriched = resolveDisplayServiceRates(
    assetsDetails.service_rates,
    getEnabledStudioServiceLabels(assetsDetails),
    assetsDetails?.rental_item?.category?.code,
  );

  return pickBestServiceRatesInOrder(
    enriched,
    assetsDetails?.rental_item?.category?.code,
  );
}
