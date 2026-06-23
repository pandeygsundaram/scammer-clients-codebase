/** Map backend service codes to add-studio form keys. */
import { getVariantRateEntries } from "@/lib/rental/mixMastering";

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
    vfx: "full_suite_video",
    full_suite_video: "full_suite_video",
    full_suite: "full_suite",
    editing: "editing",
    song_recording: "song_recording",
  };
  return map[normalized] || normalized;
}

/** Resolve a service code when the API returns service: null on service_rates. */
export function resolveServiceRateCode(serviceRate: any): string | undefined {
  if (serviceRate?.service?.code) {
    return normalizeFormServiceKey(serviceRate.service.code);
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
  if (/edit/.test(lower)) return "editing";
  if (/di|colourist|color|colour|grading/.test(lower)) return "di_colourist";
  if (/full.*suite|full suite studio/.test(lower)) return "full_suite_video";
  if (/voice|dialogue|dubbing/.test(lower)) return "voice_dialogue";
  if (/sound design|sfx/.test(lower)) return "sound_design";
  if (/mix|master/.test(lower)) return "mix_mastering";
  if (/full suite/.test(lower)) return "full_suite";
  return normalizeFormServiceKey(lower.replace(/\s+/g, "_"));
}

export function getEnabledStudioServiceLabels(assetsDetails: any): string[] {
  const raw =
    assetsDetails?.rental_item?.services ||
    assetsDetails?.rental_item?.sub_types ||
    assetsDetails?.tags ||
    [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) =>
      typeof item === "string" ? item : item?.name || item?.code || "",
    )
    .filter(Boolean);
}

/**
 * Attach synthetic service codes to orphan service_rates (service: null) so
 * producer UI can show all enabled studio services after a partial save.
 */
export function resolveDisplayServiceRates(
  serviceRates: any[] | undefined,
  enabledServiceLabels?: string[],
): any[] {
  if (!serviceRates?.length) return [];
  const labels = enabledServiceLabels?.filter(Boolean) ?? [];
  if (!labels.length) return serviceRates;

  const enriched = serviceRates.map((sr) => ({ ...sr }));
  const covered = new Set(
    pickBestServiceRates(enriched)
      .map((sr) => resolveServiceRateCode(sr))
      .filter(Boolean),
  );

  const missingKeys = labels
    .map(studioServiceLabelToFormKey)
    .filter((key): key is string => Boolean(key && !covered.has(key)));

  if (!missingKeys.length) return enriched;

  const unclaimedOrphans = enriched.filter((sr) => !resolveServiceRateCode(sr));
  const usedOrphanIds = new Set<string>();

  for (const formKey of missingKeys) {
    const orphan = unclaimedOrphans.find((sr) => !usedOrphanIds.has(sr.id));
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
