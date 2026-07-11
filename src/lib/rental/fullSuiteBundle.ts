import {
  findMixVariantEntry,
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  resolveRateEntryPrice,
  resolveVariantCode,
  resolveVariantFullMoviePackage,
  resolveVariantName,
  VARIANT_CODE_TO_MIX_FORMAT_ID,
} from "@/lib/rental/mixMastering";
import { findServiceRate } from "@/lib/rental/serviceRates";
import { parseMoneyAmount } from "@/features/rental/studio/utils/deliverablePricing";

/** Selected mix format — standard ids (`5.1`, `7.1`, `atmos`) or custom variant id/code. */
export type FullSuiteMixType = string;

export type FullSuiteMixOption = {
  id: string;
  label: string;
};

export type FullSuiteComponentKey =
  | "dubbing"
  | "songs"
  | "sfx"
  | "mixing"
  | "editing"
  | "di";

/** Internal bundle line items — not standalone producer-facing services. */
export const BUNDLE_COMPONENT_SERVICE_CODES = new Set(["song_recording"]);

function matchesFullSuiteComponentRow(
  row: any,
  component: FullSuiteComponentKey,
): boolean {
  const code = (row.rate_type?.code || "").toLowerCase();
  const name = (row.rate_type?.name || "").toLowerCase();
  const text = `${code} ${name}`;

  switch (component) {
    case "dubbing":
      return /dubbing|voice|dialogue/.test(text);
    case "songs":
      return /song|sound_recording/.test(text);
    case "sfx":
      return /sound_design|sfx/.test(text);
    case "mixing":
      return /mix|master/.test(text);
    case "editing":
      if (/color|colour|colourist|grad/.test(text)) return false;
      return /offline|\bedit(?:ing|s)?\b/.test(text);
    case "di":
      if (/offline/.test(text)) return false;
      if (/color|colour|colourist|grad/.test(text)) return true;
      return /\bdi\b|di&|di_/.test(text);
    default:
      return false;
  }
}

export function getFullSuiteServiceRate(serviceRates: any[] | undefined) {
  return (
    findServiceRate(serviceRates, "full_suite") ??
    findServiceRate(serviceRates, "full_suite_video") ??
    findServiceRate(serviceRates, "fullpipeline")
  );
}

/** Find a component row inside full_suite.service_rates[].rates[]. */
export function findFullSuiteComponentRate(
  serviceRates: any[] | undefined,
  component: FullSuiteComponentKey,
): any | undefined {
  const fullSuite = getFullSuiteServiceRate(serviceRates);
  return (fullSuite?.rates || []).find((row: any) =>
    matchesFullSuiteComponentRow(row, component),
  );
}

function getMetaValue(row: any, ...labels: string[]): string | undefined {
  const meta = row?.meta_data;
  if (!meta || typeof meta !== "object") return undefined;

  for (const label of labels) {
    if (meta[label] != null && String(meta[label]).trim()) {
      return String(meta[label]);
    }
  }

  for (const label of labels) {
    const needle = label.toLowerCase();
    for (const [key, value] of Object.entries(meta)) {
      if (
        key.toLowerCase().includes(needle) &&
        value != null &&
        String(value).trim()
      ) {
        return String(value);
      }
    }
  }

  return undefined;
}

function resolveSuiteRowPrice(row: any | undefined): number {
  if (!row) return 0;
  const raw =
    resolveRateEntryPrice(row) ?? row.allocated_value ?? row.price ?? row.full_movie_price;
  const amount = parseMoneyAmount(raw);
  return amount > 0 ? amount : 0;
}

function usesSuiteSectionPricing(serviceRates: any[] | undefined): boolean {
  const fullSuite = getFullSuiteServiceRate(serviceRates);
  return (fullSuite?.rates?.length ?? 0) > 0;
}

export function isFullSuiteComponentActive(
  serviceRates: any[] | undefined,
  component: FullSuiteComponentKey,
): boolean {
  const row = findFullSuiteComponentRate(serviceRates, component);
  if (!row) return false;

  if (component === "mixing") {
    return (row.variant || []).some(
      (entry: any) => resolveSuiteRowPrice(entry) > 0,
    );
  }

  return resolveSuiteRowPrice(row) > 0;
}

function getStandaloneMoviePrice(
  serviceRates: any[] | undefined,
  codes: string[],
): number {
  for (const code of codes) {
    const service = findServiceRate(serviceRates, code);
    const price = parseFloat(String(service?.full_movie_price || "0"));
    if (price > 0) return price;
  }
  return 0;
}

export function getDubbingSuitePrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "dubbing");
  if (row) return resolveSuiteRowPrice(row);
  if (usesSuiteSectionPricing(serviceRates)) return 0;
  return getStandaloneMoviePrice(serviceRates, ["voice_dialogue"]);
}

export function getDubbingSuiteHours(
  serviceRates: any[] | undefined,
): string {
  if (!isFullSuiteComponentActive(serviceRates, "dubbing")) {
    return "";
  }

  const row = findFullSuiteComponentRate(serviceRates, "dubbing");
  const fromMeta = getMetaValue(row, "Included Hours");
  if (fromMeta) return fromMeta;

  const fromRow = row?.full_movie_hour;
  return fromRow != null && String(fromRow).trim() ? String(fromRow) : "";
}

export function getSongRecordingPrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "songs");
  if (row) return resolveSuiteRowPrice(row);
  if (usesSuiteSectionPricing(serviceRates)) return 0;

  const songService = findServiceRate(serviceRates, "song_recording");
  if (songService?.full_movie_price) {
    return parseMoneyAmount(songService.full_movie_price);
  }
  return 0;
}

export function getSongRecordingCount(
  serviceRates: any[] | undefined,
): string {
  if (!isFullSuiteComponentActive(serviceRates, "songs")) {
    return "";
  }

  const row = findFullSuiteComponentRate(serviceRates, "songs");
  const fromMeta = getMetaValue(row, "Number of Songs");
  if (fromMeta) return fromMeta;

  const fromRow = row?.full_movie_hour;
  return fromRow != null && String(fromRow).trim() ? String(fromRow) : "";
}

export function getSoundDesignSuitePrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "sfx");
  if (row) return resolveSuiteRowPrice(row);
  if (usesSuiteSectionPricing(serviceRates)) return 0;
  return getStandaloneMoviePrice(serviceRates, ["sound_design"]);
}

export function getFullSuiteMixingRateRow(serviceRates: any[] | undefined) {
  const suiteRow = findFullSuiteComponentRate(serviceRates, "mixing");
  if (suiteRow?.variant?.length) return suiteRow;
  if (usesSuiteSectionPricing(serviceRates)) return suiteRow;
  return findServiceRate(serviceRates, "mix_mastering");
}

function resolveFullSuiteMixSelectionId(entry: any): string {
  const variantCode = resolveVariantCode(entry);
  const standardId = variantCode
    ? VARIANT_CODE_TO_MIX_FORMAT_ID[variantCode]
    : undefined;
  return standardId || entry.variant?.id || variantCode || "";
}

function matchesMixSelection(entry: any, mixSelectionId: string): boolean {
  if (!mixSelectionId) return false;
  return resolveFullSuiteMixSelectionId(entry) === mixSelectionId;
}

export function findFullSuiteMixVariantEntry(
  serviceRates: any[] | undefined,
  mixSelectionId: FullSuiteMixType,
) {
  const mixingRow = getFullSuiteMixingRateRow(serviceRates);
  if (!mixingRow?.variant?.length) return undefined;

  const standardCode = MIX_FORMAT_ID_TO_VARIANT_CODE[mixSelectionId];
  if (standardCode) {
    const fromSuite = mixingRow.variant.find(
      (entry: any) => resolveVariantCode(entry) === standardCode,
    );
    if (fromSuite) return fromSuite;

    return findMixVariantEntry(mixingRow, standardCode);
  }

  return mixingRow.variant.find((entry: any) =>
    matchesMixSelection(entry, mixSelectionId),
  );
}

export function getFullSuiteMixPrice(
  serviceRates: any[] | undefined,
  mixType: FullSuiteMixType,
): number {
  const suiteMixRow = findFullSuiteComponentRate(serviceRates, "mixing");
  const variantEntry = findFullSuiteMixVariantEntry(serviceRates, mixType);

  if (variantEntry) {
    const suitePrice = resolveSuiteRowPrice(variantEntry);
    if (suitePrice > 0) return suitePrice;

    const moviePackage = resolveVariantFullMoviePackage(variantEntry);
    const variantPrice = parseMoneyAmount(
      moviePackage.fullPackagePrice || variantEntry.full_movie_price,
    );
    if (variantPrice > 0) return variantPrice;
  }

  if (suiteMixRow || usesSuiteSectionPricing(serviceRates)) return 0;

  const mixingService = findServiceRate(serviceRates, "mix_mastering");
  if (!mixingService) return 0;

  const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[mixType];
  if (variantCode && mixingService.variant?.length) {
    const mixVariantEntry = findMixVariantEntry(mixingService, variantCode);
    if (mixVariantEntry) {
      const moviePackage = resolveVariantFullMoviePackage(mixVariantEntry);
      const variantPrice = parseMoneyAmount(
        moviePackage.fullPackagePrice || mixVariantEntry.full_movie_price,
      );
      if (variantPrice > 0) return variantPrice;
    }
  }

  return parseMoneyAmount(mixingService.full_movie_price);
}

export function getFullSuiteMixMaxMinutes(
  serviceRates: any[] | undefined,
  mixType: FullSuiteMixType,
): string | undefined {
  const variantEntry = findFullSuiteMixVariantEntry(serviceRates, mixType);
  if (!variantEntry) return undefined;

  const fromMeta = getMetaValue(variantEntry, "Max Duration");
  if (fromMeta) return fromMeta;

  const moviePackage = resolveVariantFullMoviePackage(variantEntry);
  return (
    moviePackage.fullPackageMaxDuration ||
    variantEntry.full_movie_hour ||
    undefined
  );
}

export function getOfflineEditingSuitePrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "editing");
  if (row) return resolveSuiteRowPrice(row);
  if (usesSuiteSectionPricing(serviceRates)) return 0;
  return getStandaloneMoviePrice(serviceRates, ["editing"]);
}

export function getDiColourSuitePrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "di");
  if (row) return resolveSuiteRowPrice(row);
  if (usesSuiteSectionPricing(serviceRates)) return 0;
  return getStandaloneMoviePrice(serviceRates, ["di_colourist"]);
}

export function getFullSuiteMixLabel(
  serviceRates: any[] | undefined,
  mixSelectionId: FullSuiteMixType,
): string {
  const entry = findFullSuiteMixVariantEntry(serviceRates, mixSelectionId);
  if (entry) return resolveVariantName(entry);

  const fallbackLabels: Record<string, string> = {
    "5.1": "5.1 Surround",
    "7.1": "7.1 Surround",
    atmos: "Dolby Atmos",
  };
  return fallbackLabels[mixSelectionId] || "Mix Format";
}

/** Mix formats selectable in Full Suite booking — standard + custom, with price > 0. */
export function getAvailableFullSuiteMixOptions(
  serviceRates: any[] | undefined,
): FullSuiteMixOption[] {
  const mixingRow = getFullSuiteMixingRateRow(serviceRates);
  if (!mixingRow?.variant?.length) return [];

  const options: FullSuiteMixOption[] = [];
  for (const entry of mixingRow.variant) {
    if (resolveSuiteRowPrice(entry) <= 0) continue;

    const id = resolveFullSuiteMixSelectionId(entry);
    if (!id) continue;

    options.push({
      id,
      label: resolveVariantName(entry),
    });
  }
  return options;
}

/** @deprecated Use getAvailableFullSuiteMixOptions */
export function getAvailableFullSuiteMixTypes(
  serviceRates: any[] | undefined,
): FullSuiteMixType[] {
  return getAvailableFullSuiteMixOptions(serviceRates).map((option) => option.id);
}
