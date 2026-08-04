import { normalizeFormServiceKey } from "@/lib/rental/serviceRates";
import {
  DynamicFieldConfig,
  DynamicSuiteSection,
  MixFormatPricing,
  ServicePricing,
} from "../types/addStudio";

export type ServiceVariantRow = {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  fields_config?: DynamicFieldConfig[];
};

export type ServiceRateTypeRow = {
  id: string;
  name: string;
  code: string;
  unit: string;
  has_discount?: boolean;
  is_fixed?: boolean;
  description?: string | null;
  fields_config?: DynamicFieldConfig[];
  variant?: ServiceVariantRow[];
};

export type ServiceFieldRow = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  short_description?: string | null;
  rate_type?: ServiceRateTypeRow[];
  variant?: ServiceVariantRow[];
};

export type ServiceDisplayItem = {
  value: string;
  label: string;
  description: string;
  formKey: string;
  code: string;
  serviceId?: string;
  isFullOption: boolean;
};

export type ServiceRenderMode =
  | "plain_rates"
  | "service_variants"
  | "suite_sections";

export function getServiceFieldResults(
  serviceFields: unknown,
): ServiceFieldRow[] {
  const results = (serviceFields as { data?: { results?: ServiceFieldRow[] } })
    ?.data?.results;
  return Array.isArray(results) ? results : [];
}

export function findServiceFieldByFormKey(
  serviceFields: unknown,
  formKey: string,
): ServiceFieldRow | undefined {
  const results = getServiceFieldResults(serviceFields);
  if (results.length === 0) return undefined;

  const normalizedTarget = normalizeFormServiceKey(formKey) || formKey;

  const exact = results.find((field) => {
    const code = (field.code || "").toLowerCase().trim();
    return (normalizeFormServiceKey(code) || code) === normalizedTarget;
  });
  if (exact) return exact;

  return results.find((field) =>
    serviceFieldMatchesFormKey(field, normalizedTarget),
  );
}

function serviceFieldMatchesFormKey(
  item: ServiceFieldRow,
  formKey: string,
): boolean {
  const code = (item.code || "").toLowerCase().trim();
  const name = (item.name || "").toLowerCase().trim();

  if (normalizeFormServiceKey(code) === formKey) return true;

  if (formKey === "editing") {
    if (code === "editing") return true;
    return name === "editing" || /offline edit/.test(name);
  }

  if (formKey === "mix_mastering") {
    return code === "mix_mastering" || code === "mixing";
  }
  if (formKey === "voice_dialogue") {
    return code === "voice_dialogue" || code === "dubbing";
  }
  if (formKey === "sound_design") {
    return code === "sound_design" || code === "sfx";
  }
  if (formKey === "song_recording") {
    return code === "song_recording" || /song/.test(code);
  }
  if (formKey === "di_colourist") {
    if (code === "editing") return false;
    if (
      code === "di_colourist" ||
      code === "di_colorist" ||
      code === "di"
    ) {
      return true;
    }
    if (/color|colour|colourist|grading/.test(code)) return true;
    if (name === "editing") return false;
    return (
      /\bdi\b|di color|di &|colourist|color grading|colour grading/.test(
        name,
      )
    );
  }
  if (formKey === "full_suite_video") {
    return (
      code === "full_suite_video" ||
      code === "full_suite" ||
      code === "vfx" ||
      /full|suite|vfx/.test(name)
    );
  }

  return code === formKey;
}

export function getServiceRateTypes(
  serviceFields: unknown,
  formKey: string,
): ServiceRateTypeRow[] {
  return findServiceFieldByFormKey(serviceFields, formKey)?.rate_type ?? [];
}

export function getServiceVariants(
  serviceFields: unknown,
  formKey: string,
): ServiceVariantRow[] {
  return findServiceFieldByFormKey(serviceFields, formKey)?.variant ?? [];
}

export function isFullSuiteServiceField(
  field: ServiceFieldRow | undefined,
): boolean {
  if (!field) return false;
  const code = (field.code || "").toLowerCase().trim();
  const normalized = normalizeFormServiceKey(code) || code;
  return (
    normalized === "full_suite" ||
    normalized === "full_suite_video" ||
    code === "fullpipeline" ||
    isFullServiceOption(code, field.name || "")
  );
}

/** Default dynamic fields when API rate_type has empty fields_config (e.g. video full suite). */
export function resolveSuiteSectionFieldConfigs(
  rate: ServiceRateTypeRow,
): DynamicFieldConfig[] {
  if (rate.fields_config?.length) return rate.fields_config;

  const code = (rate.code || "").toLowerCase();
  const unit = (rate.unit || "").toLowerCase();

  if (/offline/.test(code) || unit === "bundle") {
    return [
      {
        name: "total_hours",
        type: "number",
        unit: "hrs",
        label: "Total Hours",
      },
      {
        name: "max_days",
        type: "number",
        unit: "days",
        label: "Max Day",
      },
    ];
  }
  if (/di|color|grad/.test(code)) {
    return [
      {
        name: "total_minutes",
        type: "number",
        unit: "mins",
        label: "Total Minutes",
      },
    ];
  }

  return [];
}

export function getServiceRenderMode(
  field: ServiceFieldRow | undefined,
): ServiceRenderMode {
  if (!field) return "plain_rates";
  if ((field.variant?.length ?? 0) > 0) return "service_variants";
  if (isFullSuiteServiceField(field)) return "suite_sections";
  if (
    field.rate_type?.some(
      (rate) =>
        (rate.fields_config?.length ?? 0) > 0 ||
        (rate.variant?.length ?? 0) > 0,
    )
  ) {
    return "suite_sections";
  }
  return "plain_rates";
}

export function serviceFieldHasMixVariants(
  serviceFields: unknown,
  formKey: string,
): boolean {
  return (
    getServiceRenderMode(findServiceFieldByFormKey(serviceFields, formKey)) ===
    "service_variants"
  );
}

export function inferServiceRateModel(
  field: ServiceFieldRow | undefined,
): ServicePricing["rateType"] {
  const mode = getServiceRenderMode(field);
  if (mode === "service_variants") return "mix_master";
  if (mode === "suite_sections") return "standard";
  const units = (field?.rate_type ?? []).map((rate) => normalizeRateUnit(rate.unit) || rate.unit);
  if (units.includes("minute") && units.includes("reel")) return "minute_reel";
  return "standard";
}

export function hasVolumeDiscountRateType(
  rateTypes: ServiceRateTypeRow[],
): boolean {
  return rateTypes.some(
    (rate) =>
      rate.has_discount &&
      (rate.unit === "day" || rate.unit === "reel" || rate.unit === "minute"),
  );
}

export type RatePricingField =
  | "hourlyRate"
  | "dayShiftRate"
  | "perMinuteRate"
  | "perReelRate";

const RATE_UNIT_FIELD: Record<string, RatePricingField> = {
  hour: "hourlyRate",
  day: "dayShiftRate",
  minute: "perMinuteRate",
  reel: "perReelRate",
};

const RATE_FIELD_SUFFIX: Record<RatePricingField, string> = {
  hourlyRate: "/ hr",
  dayShiftRate: "/ day",
  perMinuteRate: "/ min",
  perReelRate: "/ reel",
};

const RATE_FIELD_ID: Record<RatePricingField, keyof ServicePricing> = {
  hourlyRate: "hourlyRateId",
  dayShiftRate: "dayShiftRateId",
  perMinuteRate: "perMinuteRateId",
  perReelRate: "perReelRateId",
};

export function normalizeRateUnit(unit?: string): string | undefined {
  if (!unit) return undefined;
  const lower = unit.toLowerCase().trim();
  if (lower === "min") return "minute";
  if (lower === "hr") return "hour";
  return lower;
}

export function getPlainServiceRateEntries(serviceRate: any): any[] {
  if (!serviceRate) return [];
  return serviceRate.rates ?? serviceRate.rate_types ?? [];
}

export function findRateEntryByUnit(
  rates: any[],
  unit: string,
): any | undefined {
  const target = normalizeRateUnit(unit);
  if (!target) return undefined;

  return rates.find((entry) => {
    const rateType =
      typeof entry?.rate_type === "object" ? entry.rate_type : undefined;
    const entryUnit = normalizeRateUnit(rateType?.unit);
    if (entryUnit === target) return true;

    const code = (rateType?.code || "").toLowerCase();
    if (target === "minute" && /per_minute|minute/.test(code)) return true;
    if (target === "reel" && /per_reel|reel/.test(code)) return true;
    if (target === "hour" && /hourly|hour/.test(code)) return true;
    if (target === "day" && /day/.test(code)) return true;
    return false;
  });
}

export function findServiceFieldRateTypeId(
  field: ServiceFieldRow | undefined,
  unit: string,
): string | undefined {
  const target = normalizeRateUnit(unit);
  return field?.rate_type?.find(
    (rate) => normalizeRateUnit(rate.unit) === target,
  )?.id;
}

export function getPricingFieldForRateUnit(
  unit: string,
): RatePricingField | null {
  return RATE_UNIT_FIELD[normalizeRateUnit(unit) || unit] ?? null;
}

export function getRateSuffix(field: RatePricingField): string {
  return RATE_FIELD_SUFFIX[field];
}

export function getRateTypeIdField(
  field: RatePricingField,
): keyof ServicePricing {
  return RATE_FIELD_ID[field];
}

export function getBillableRateTypes(
  rateTypes: ServiceRateTypeRow[],
): ServiceRateTypeRow[] {
  return rateTypes.filter(
    (rate) =>
      rate.unit !== "movie" &&
      rate.unit !== "bundle" &&
      rate.is_fixed !== true,
  );
}

const RATE_TYPE_SUBTITLE_BY_UNIT: Record<string, string> = {
  hour: "Rate per hour of studio time",
  minute: "Rate per minute of footage",
  reel: "Rate per reel",
  day: "Per day charge",
};

/** Title for rate card — ensures "(Max 20 min)" is beside the title for per-reel. */
export function resolveRateTypeTitle(rate: ServiceRateTypeRow): string {
  const rawName = rate.name || "";
  const unit = (rate.unit || "").toLowerCase();
  const code = (rate.code || "").toLowerCase();

  if (unit === "reel" || /per_reel|reel/.test(code) || /per reel/i.test(rawName)) {
    if (!/max.*20.*min/i.test(rawName)) {
      return `${rawName} (Max 20 min)`.trim();
    }
    return rawName.replace(/\(MAX\.?\s*20\s*MIN\)/i, "(Max 20 min)");
  }

  return rawName;
}

/** Subtitle under rate card title — API description first, then unit fallback. */
export function resolveRateTypeSubtitle(rate: ServiceRateTypeRow): string {
  const unit = (rate.unit || "").toLowerCase();
  const code = (rate.code || "").toLowerCase();
  let fromApi = rate.description?.trim();

  if (unit === "reel" || /per_reel|reel/.test(code)) {
    if (fromApi) {
      const cleaned = fromApi.replace(/\s*\(Max\.?\s*20\s*min\)/i, "").trim();
      return cleaned || "Rate per reel";
    }
    return "Rate per reel";
  }

  if (fromApi) return fromApi;

  if (RATE_TYPE_SUBTITLE_BY_UNIT[unit]) {
    return RATE_TYPE_SUBTITLE_BY_UNIT[unit];
  }

  if (/per_minute|minute/.test(code)) {
    return RATE_TYPE_SUBTITLE_BY_UNIT.minute;
  }
  if (/hourly|hour/.test(code)) {
    return RATE_TYPE_SUBTITLE_BY_UNIT.hour;
  }

  return "";
}

export function buildMixFormatsFromVariants(
  field: ServiceFieldRow,
): MixFormatPricing[] {
  return (field.variant ?? []).map((variant) => ({
    id: variant.id,
    code: variant.code,
    label: variant.name,
    variantId: variant.id,
    enabled: false,
    hourlyRate: "",
    dayShiftRate: "",
    dayShiftDuration: "8",
    perMinuteRate: "",
    perReelRate: "",
    fullPackagePrice: "",
    fullPackageMaxDuration: "",
    fullPackageMaxDays: "",
    fullPackageDiscount: "",
    volumeDiscountTiers: [],
    deliverables: [],
  }));
}

export function buildSuiteSectionsFromField(
  field: ServiceFieldRow,
): DynamicSuiteSection[] {
  return (field.rate_type ?? []).map((rate) => {
    const fieldConfigs = resolveSuiteSectionFieldConfigs(rate);
    return {
      rateTypeId: rate.id,
      code: rate.code,
      name: rate.name,
      description: rate.description,
      enabled: true,
      fieldConfigs,
      fields: Object.fromEntries(fieldConfigs.map((config) => [config.name, ""])),
      allocatedValue: "",
      nestedVariants:
        (rate.variant?.length ?? 0) > 0
          ? (rate.variant ?? []).map((variant) => ({
              id: variant.id,
              code: variant.code,
              name: variant.name,
              enabled: false,
              fieldConfigs: variant.fields_config ?? [],
              fields: Object.fromEntries(
                (variant.fields_config ?? []).map((config) => [
                  config.name,
                  "",
                ]),
              ),
              allocatedValue: "",
            }))
          : undefined,
    };
  });
}

function mergeSuiteSectionState(
  apiSection: DynamicSuiteSection,
  prev?: DynamicSuiteSection,
): DynamicSuiteSection {
  if (!prev) return apiSection;

  const prevHasStructure =
    (prev.fieldConfigs?.length ?? 0) > 0 ||
    (prev.nestedVariants?.length ?? 0) > 0;

  return {
    ...apiSection,
    enabled: prevHasStructure ? prev.enabled : apiSection.enabled,
    allocatedValue: prev.allocatedValue,
    fields: { ...apiSection.fields, ...prev.fields },
    nestedVariants: apiSection.nestedVariants?.map((variant) => {
      const prevVariant = prev.nestedVariants?.find(
        (item) => item.id === variant.id || item.code === variant.code,
      );
      if (!prevVariant) return variant;
      return {
        ...variant,
        enabled: prevVariant.enabled,
        allocatedValue: prevVariant.allocatedValue,
        fields: { ...variant.fields, ...prevVariant.fields },
      };
    }),
  };
}

export function ensureServicePricingStructure(
  pricing: ServicePricing,
  field: ServiceFieldRow | undefined,
): ServicePricing {
  const withRateType =
    field && !pricing.rateType
      ? { ...pricing, rateType: inferServiceRateModel(field) }
      : pricing;

  if (!field) return withRateType;
  const mode = getServiceRenderMode(field);

  if (
    mode === "service_variants" &&
    (!withRateType.mixFormats || withRateType.mixFormats.length === 0)
  ) {
    return {
      ...withRateType,
      mixFormats: buildMixFormatsFromVariants(field),
      rateType: "mix_master",
    };
  }

  if (mode === "suite_sections") {
    const freshSections = buildSuiteSectionsFromField(field);
    const existing = withRateType.suiteSections ?? [];
    const needsFieldConfigs = existing.some(
      (section) =>
        (section.fieldConfigs?.length ?? 0) === 0 &&
        !(section.nestedVariants?.length ?? 0),
    );

    if (existing.length === 0 || needsFieldConfigs) {
      return {
        ...withRateType,
        suiteSections: freshSections.map((section) => {
          const prev = existing.find(
            (item) =>
              item.rateTypeId === section.rateTypeId || item.code === section.code,
          );
          return mergeSuiteSectionState(section, prev);
        }),
      };
    }
  }

  return withRateType;
}

function isFullServiceOption(code: string, name: string): boolean {
  const combined = `${code} ${name}`.toLowerCase();
  return (
    /full/i.test(combined) ||
    /all-in-one|all in one|full suite|full pipeline/i.test(combined)
  );
}

export function mapServiceFieldsToDisplayItems(
  serviceFields: unknown,
): ServiceDisplayItem[] {
  return getServiceFieldResults(serviceFields).map((field) => {
    const code = (field.code || "").toLowerCase().trim();
    const formKey = normalizeFormServiceKey(code) || code;
    const name = field.name || code;
    const description =
      field.description?.trim() || field.short_description?.trim() || "";

    return {
      value: name,
      label: name,
      description,
      formKey,
      code,
      serviceId: field.id,
      isFullOption: isFullServiceOption(code, name),
    };
  });
}
