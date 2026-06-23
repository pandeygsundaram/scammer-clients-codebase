import {
  findMixVariantEntry,
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  resolveVariantFullMoviePackage,
} from "@/lib/rental/mixMastering";
import { findServiceRate } from "@/lib/rental/serviceRates";

export type FullSuiteMixType = "5.1" | "7.1" | "atmos";

/** Internal bundle line items — not standalone producer-facing services. */
export const BUNDLE_COMPONENT_SERVICE_CODES = new Set(["song_recording"]);

const LEGACY_SONG_RECORDING_PRICE = 150000;

export function getSongRecordingPrice(
  serviceRates: any[] | undefined,
): number {
  const songService = findServiceRate(serviceRates, "song_recording");
  if (songService?.full_movie_price) {
    return parseFloat(songService.full_movie_price) || 0;
  }
  return LEGACY_SONG_RECORDING_PRICE;
}

export function getSongRecordingCount(
  serviceRates: any[] | undefined,
): string {
  const songService = findServiceRate(serviceRates, "song_recording");
  return songService?.full_movie_hour || "5";
}

export function getFullSuiteMixPrice(
  serviceRates: any[] | undefined,
  mixType: FullSuiteMixType,
): number {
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
  const mixingService =
    findServiceRate(serviceRates, "mix_mastering") ??
    findServiceRate(serviceRates, "mixing");
  if (!mixingService) return undefined;

  const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[mixType];
  if (!variantCode || !mixingService.variant?.length) return undefined;

  const variantEntry = findMixVariantEntry(mixingService, variantCode);
  if (!variantEntry) return undefined;

  const moviePackage = resolveVariantFullMoviePackage(variantEntry);
  return (
    moviePackage.fullPackageMaxDuration ||
    variantEntry.full_movie_hour ||
    undefined
  );
}
