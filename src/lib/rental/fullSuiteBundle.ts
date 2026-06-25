import {
  findMixVariantEntry,
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  resolveRateEntryPrice,
  resolveVariantCode,
  resolveVariantFullMoviePackage,
} from "@/lib/rental/mixMastering";
import { findServiceRate } from "@/lib/rental/serviceRates";

export type FullSuiteMixType = "5.1" | "7.1" | "atmos";

export type FullSuiteComponentKey =
  | "dubbing"
  | "songs"
  | "sfx"
  | "mixing"
  | "editing"
  | "di";

/** Internal bundle line items — not standalone producer-facing services. */
export const BUNDLE_COMPONENT_SERVICE_CODES = new Set(["song_recording"]);

const COMPONENT_CODE_MATCHERS: Record<FullSuiteComponentKey, RegExp> = {
  dubbing: /dubbing|voice|dialogue/,
  songs: /song|sound_recording/,
  sfx: /sound_design|sfx/,
  mixing: /mix|master/,
  editing: /offline|edit/,
  di: /di|color|colour|grad/,
};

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
  const pattern = COMPONENT_CODE_MATCHERS[component];
  return (fullSuite?.rates || []).find((row: any) => {
    const code = (row.rate_type?.code || "").toLowerCase();
    const name = (row.rate_type?.name || "").toLowerCase();
    return pattern.test(code) || pattern.test(name);
  });
}

function getMetaValue(row: any, ...labels: string[]): string | undefined {
  const meta = row?.meta_data;
  if (!meta || typeof meta !== "object") return undefined;
  for (const label of labels) {
    if (meta[label] != null && String(meta[label]).trim()) {
      return String(meta[label]);
    }
  }
  return undefined;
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
  if (row) {
    const price = parseFloat(resolveRateEntryPrice(row) || "0");
    if (price > 0) return price;
  }
  return getStandaloneMoviePrice(serviceRates, ["voice_dialogue", "dubbing"]);
}

export function getDubbingSuiteHours(
  serviceRates: any[] | undefined,
): string {
  const row = findFullSuiteComponentRate(serviceRates, "dubbing");
  const fromMeta = getMetaValue(row, "Included Hours");
  if (fromMeta) return fromMeta;

  const dubbingService =
    findServiceRate(serviceRates, "voice_dialogue") ??
    findServiceRate(serviceRates, "dubbing");
  return dubbingService?.full_movie_hour || "200";
}

export function getSongRecordingPrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "songs");
  if (row) {
    const price = parseFloat(resolveRateEntryPrice(row) || "0");
    if (price > 0) return price;
  }

  const songService = findServiceRate(serviceRates, "song_recording");
  if (songService?.full_movie_price) {
    return parseFloat(songService.full_movie_price) || 0;
  }
  return 0;
}

export function getSongRecordingCount(
  serviceRates: any[] | undefined,
): string {
  const row = findFullSuiteComponentRate(serviceRates, "songs");
  const fromMeta = getMetaValue(row, "Number of Songs");
  if (fromMeta) return fromMeta;

  const songService = findServiceRate(serviceRates, "song_recording");
  return songService?.full_movie_hour || "5";
}

export function getSoundDesignSuitePrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "sfx");
  if (row) {
    const price = parseFloat(resolveRateEntryPrice(row) || "0");
    if (price > 0) return price;
  }
  return getStandaloneMoviePrice(serviceRates, ["sound_design", "sfx"]);
}

export function getFullSuiteMixingRateRow(serviceRates: any[] | undefined) {
  const suiteRow = findFullSuiteComponentRate(serviceRates, "mixing");
  if (suiteRow?.variant?.length) return suiteRow;

  return (
    findServiceRate(serviceRates, "mix_mastering") ??
    findServiceRate(serviceRates, "mixing")
  );
}

function findFullSuiteMixVariantEntry(
  serviceRates: any[] | undefined,
  mixType: FullSuiteMixType,
) {
  const mixingRow = getFullSuiteMixingRateRow(serviceRates);
  if (!mixingRow?.variant?.length) return undefined;

  const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[mixType];
  if (!variantCode) return undefined;

  const fromSuite = mixingRow.variant.find(
    (entry: any) => resolveVariantCode(entry) === variantCode,
  );
  if (fromSuite) return fromSuite;

  return findMixVariantEntry(mixingRow, variantCode);
}

export function getFullSuiteMixPrice(
  serviceRates: any[] | undefined,
  mixType: FullSuiteMixType,
): number {
  const variantEntry = findFullSuiteMixVariantEntry(serviceRates, mixType);
  if (variantEntry) {
    const suitePrice = parseFloat(resolveRateEntryPrice(variantEntry) || "0");
    if (suitePrice > 0) return suitePrice;

    const moviePackage = resolveVariantFullMoviePackage(variantEntry);
    const variantPrice = parseFloat(
      moviePackage.fullPackagePrice || variantEntry.full_movie_price || "0",
    );
    if (variantPrice > 0) return variantPrice;
  }

  const mixingService =
    findServiceRate(serviceRates, "mix_mastering") ??
    findServiceRate(serviceRates, "mixing");
  if (!mixingService) return 0;

  const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[mixType];
  if (variantCode && mixingService.variant?.length) {
    const variantEntry = findMixVariantEntry(mixingService, variantCode);
    if (variantEntry) {
      const moviePackage = resolveVariantFullMoviePackage(variantEntry);
      const variantPrice = parseFloat(
        moviePackage.fullPackagePrice ||
          variantEntry.full_movie_price ||
          "0",
      );
      if (variantPrice > 0) return variantPrice;
    }
  }

  return parseFloat(mixingService.full_movie_price || "0");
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
  if (row) {
    const price = parseFloat(resolveRateEntryPrice(row) || "0");
    if (price > 0) return price;
  }
  return getStandaloneMoviePrice(serviceRates, ["editing"]);
}

export function getDiColourSuitePrice(
  serviceRates: any[] | undefined,
): number {
  const row = findFullSuiteComponentRate(serviceRates, "di");
  if (row) {
    const price = parseFloat(resolveRateEntryPrice(row) || "0");
    if (price > 0) return price;
  }
  return getStandaloneMoviePrice(serviceRates, ["di_colourist", "di"]);
}
