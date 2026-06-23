/** Maps UI mix-format ids to backend variant codes. */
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

export function resolveVariantCode(variantEntry: any): string | undefined {
  return variantEntry?.variant?.code || variantEntry?.code;
}

export function resolveVariantName(variantEntry: any): string {
  return (
    variantEntry?.variant?.name ||
    variantEntry?.name ||
    resolveVariantCode(variantEntry) ||
    "Mix Format"
  );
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
