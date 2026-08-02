import { useGetServicesField, useRentalCategories } from "../api/queries";
import {
  baseService,
  equipmentByServiceConfig,
  genId,
  serviceConfig,
} from "../config/addStudio";
import {
  MIX_FORMAT_ID_TO_VARIANT_CODE,
  VARIANT_CODE_TO_MIX_FORMAT_ID,
  getVariantRateEntries,
  resolveRateEntryPrice,
  resolveVariantCode,
  resolveVariantFullMoviePackage,
  resolveVariantName,
} from "@/lib/rental/mixMastering";
import {
  parseLayoutFieldData,
  serializeLayoutFieldData,
  serializeLayoutPayload,
} from "@/lib/rental/layouts";
import { parseDiscountPercent } from "@/features/rental/studio/utils/deliverablePricing";
import {
  normalizeFormServiceKey,
  resolveServiceRateCode,
  inferOrphanServiceFormKey,
  isEmptyServiceRateShell,
} from "@/lib/rental/serviceRates";
import {
  Booking,
  BookingStatus,
  DynSection,
  DynamicFieldConfig,
  DynamicSuiteSection,
  MixFormatPricing,
  PaymentStatus,
  ServicePricing,
  StudioType,
  subtypeDetailConfig,
} from "../types/addStudio";

import {
  buildMixFormatsFromVariants,
  buildSuiteSectionsFromField,
  findRateEntryByUnit,
  findServiceFieldByFormKey,
  findServiceFieldRateTypeId,
  getPlainServiceRateEntries,
  getServiceRenderMode,
  getServiceFieldResults,
  inferServiceRateModel,
  mapServiceFieldsToDisplayItems,
  ServiceFieldRow,
} from "./serviceFields";

export const buildServiceConfig = (type: StudioType) => {
  const init: Record<string, ServicePricing> = {};
  serviceConfig[type]?.forEach((s) => {
    init[s.key] = createServicePricingEntry(s.key, type);
  });

  return init;
};

export function createServicePricingEntry(
  formKey: string,
  studioType: StudioType,
  serviceId?: string,
  field?: ServiceFieldRow,
): ServicePricing {
  const rateType = field
    ? inferServiceRateModel(field)
    : formKey === "mix_mastering"
      ? "mix_master"
      : formKey === "sound_design" || formKey === "di_colourist"
        ? "minute_reel"
        : "standard";
  const renderMode = field ? getServiceRenderMode(field) : "plain_rates";

  return {
    enabled: false,
    serviceId,
    rateType,
    hourlyRate: "",
    dayShiftRate: "",
    dayShiftDuration: "8",
    perMinuteRate: "",
    perReelRate: "",
    volumeDiscountTiers: [],
    fullPackageMaxDuration: "",
    fullPackageMaxDays: "",
    fullPackagePrice: "",
    fullPackageDiscount: "",
    deliverables: [],
    mixFormats:
      renderMode === "service_variants" && field
        ? buildMixFormatsFromVariants(field)
        : [],
    suiteSections:
      renderMode === "suite_sections" && field
        ? buildSuiteSectionsFromField(field)
        : undefined,
    fullSuiteConfig: undefined,
  };
}

export function buildServiceConfigFromFields(
  serviceFields: unknown,
  studioType: StudioType,
): Record<string, ServicePricing> {
  const init: Record<string, ServicePricing> = {};

  for (const field of getServiceFieldResults(serviceFields)) {
    const code = (field.code || "").toLowerCase().trim();
    const formKey = normalizeFormServiceKey(code) || code;
    if (!formKey || init[formKey]) continue;
    init[formKey] = createServicePricingEntry(
      formKey,
      studioType,
      field.id,
      field,
    );
  }

  return init;
}

function mergeMixFormats(
  fromApi: MixFormatPricing[] | undefined,
  existing: MixFormatPricing[] | undefined,
): MixFormatPricing[] {
  const apiFormats = fromApi ?? [];
  if (apiFormats.length === 0) return existing ?? [];

  const merged = apiFormats.map((format) => {
    const prev = (existing ?? []).find(
      (item) =>
        item.id === format.id ||
        item.variantId === format.variantId ||
        (!item.isCustom && item.label === format.label),
    );
    return prev
      ? {
          ...format,
          ...prev,
          id: format.id,
          label: prev.isCustom ? prev.label : format.label,
        }
      : format;
  });

  const customOnly = (existing ?? []).filter(
    (item) => item.isCustom && !merged.some((format) => format.id === item.id),
  );

  return [...merged, ...customOnly];
}

function mergeSuiteSections(
  fromApi: DynamicSuiteSection[] | undefined,
  existing: DynamicSuiteSection[] | undefined,
): DynamicSuiteSection[] | undefined {
  const apiSections = fromApi ?? [];
  if (apiSections.length === 0) return existing;

  return apiSections.map((section) => {
    const prev = (existing ?? []).find(
      (item) => item.rateTypeId === section.rateTypeId || item.code === section.code,
    );
    if (!prev) return section;

    const prevHasStructure =
      (prev.fieldConfigs?.length ?? 0) > 0 ||
      (prev.nestedVariants?.length ?? 0) > 0;

    return {
      ...section,
      enabled: prevHasStructure ? prev.enabled : section.enabled,
      rateRowId: prev.rateRowId,
      allocatedValue: prev.allocatedValue,
      fields: { ...section.fields, ...prev.fields },
      fieldConfigs:
        (section.fieldConfigs?.length ?? 0) > 0
          ? section.fieldConfigs
          : prev.fieldConfigs,
      nestedVariants: (() => {
        const fromApi =
          section.nestedVariants?.map((variant) => {
            const prevVariant = prev.nestedVariants?.find(
              (item) => item.id === variant.id || item.code === variant.code,
            );
            if (!prevVariant) return variant;
            return {
              ...variant,
              enabled: prevVariant.enabled,
              isCustom: prevVariant.isCustom,
              variantRowId: prevVariant.variantRowId,
              name: prevVariant.isCustom ? prevVariant.name : variant.name,
              allocatedValue: prevVariant.allocatedValue,
              fields: { ...variant.fields, ...prevVariant.fields },
              fieldConfigs:
                (variant.fieldConfigs?.length ?? 0) > 0
                  ? variant.fieldConfigs
                  : prevVariant.fieldConfigs,
            };
          }) ?? [];

        const apiIds = new Set(fromApi.map((variant) => variant.id));
        const customOnly = (prev.nestedVariants ?? []).filter(
          (variant) => variant.isCustom && !apiIds.has(variant.id),
        );

        return [...fromApi, ...customOnly];
      })(),
    };
  });
}

/** Rebuild API-driven structure while preserving user edits and enabled flags. */
export function mergeServicesFromFields(
  prev: Record<string, ServicePricing>,
  serviceFields: unknown,
  studioType: StudioType,
): Record<string, ServicePricing> {
  const built = buildServiceConfigFromFields(serviceFields, studioType);
  if (Object.keys(built).length === 0) return prev;

  const merged: Record<string, ServicePricing> = {};

  for (const [key, entry] of Object.entries(built)) {
    const existing = prev[key];
    if (!existing) {
      merged[key] = entry;
      continue;
    }

    merged[key] = {
      ...entry,
      enabled: existing.enabled,
      serviceRateId: existing.serviceRateId,
      hourlyRate: existing.hourlyRate,
      dayShiftRate: existing.dayShiftRate,
      dayShiftDuration: existing.dayShiftDuration,
      perMinuteRate: existing.perMinuteRate,
      perReelRate: existing.perReelRate,
      hourlyRateId: existing.hourlyRateId,
      dayShiftRateId: existing.dayShiftRateId,
      perMinuteRateId: existing.perMinuteRateId,
      perReelRateId: existing.perReelRateId,
      volumeDiscountTiers: existing.volumeDiscountTiers,
      fullPackageMaxDuration: existing.fullPackageMaxDuration,
      fullPackageMaxDays: existing.fullPackageMaxDays,
      fullPackagePrice: existing.fullPackagePrice,
      fullPackageDiscount: existing.fullPackageDiscount,
      deliverables: existing.deliverables,
      mixFormats: mergeMixFormats(entry.mixFormats, existing.mixFormats),
      suiteSections: mergeSuiteSections(entry.suiteSections, existing.suiteSections),
    };
  }

  return merged;
}

export function buildServicesForStudioType(
  studioType: StudioType,
  serviceFields: unknown,
): Record<string, ServicePricing> {
  const fromFields = buildServiceConfigFromFields(serviceFields, studioType);
  const merged: Record<string, ServicePricing> = {};

  for (const svc of serviceConfig[studioType] ?? []) {
    const field = findServiceFieldForKey(serviceFields, svc.key);
    merged[svc.key] =
      fromFields[svc.key] ??
      createServicePricingEntry(svc.key, studioType, field?.id, field);
  }

  for (const [key, entry] of Object.entries(fromFields)) {
    if (!merged[key]) {
      merged[key] = entry;
    }
  }

  if (Object.keys(merged).length > 0) {
    return stampServiceIds(merged, serviceFields, studioType);
  }

  if (serviceConfig[studioType]?.length) {
    return stampServiceIds(
      buildServiceConfig(studioType),
      serviceFields,
      studioType,
    );
  }

  return {};
}

export function resolveServiceByFormKey(
  services: Record<string, ServicePricing>,
  formKey: string,
): ServicePricing | undefined {
  const direct = services[formKey];
  if (direct) return direct;

  const normalizedTarget = normalizeFormServiceKey(formKey) || formKey;
  for (const [key, service] of Object.entries(services)) {
    const normalizedKey = normalizeFormServiceKey(key) || key;
    if (normalizedKey === normalizedTarget) return service;
  }
  return undefined;
}

export function getServiceOptionsForFields(
  serviceFields: unknown,
  studioType: StudioType,
) {
  const fromApi = mapServiceFieldsToDisplayItems(serviceFields);
  const merged = new Map(fromApi.map((item) => [item.formKey, item]));

  for (const svc of serviceConfig[studioType] ?? []) {
    if (merged.has(svc.key)) continue;
    merged.set(svc.key, {
      value: svc.label,
      label: svc.label,
      description: svc.description,
      formKey: svc.key,
      code: svc.key,
      isFullOption: /full/i.test(svc.key),
    });
  }

  if (merged.size > 0) {
    return Array.from(merged.values());
  }

  return (subtypeDetailConfig[studioType] ?? []).map((item) => ({
    value: item.value,
    label: item.label,
    description: item.description,
    formKey: item.value,
    code: item.value,
    isFullOption: /full/i.test(item.value),
  }));
}

const getMixFormats = () => [
  {
    id: "5.1",
    label: "5.1 Surround",
    ...baseService,
  },
  {
    id: "7.1",
    label: "7.1 Surround",
    ...baseService,
  },
  {
    id: "atmos",
    label: "Dolby Atmos",
    ...baseService,
  },
];

export const getFullSuiteConfig = () => ({
  dubbing: {
    enabled: true,
    includedHours: "",
    includedDays: "",
    price: "",
  },
  songRecording: {
    enabled: true,
    songCount: "",
    price: "",
  },
  soundDesign: {
    enabled: true,
    maxMinutes: "",
    price: "",
  },
  mixMaster: {
    enabled: true,
    formats: [
      {
        id: "5.1",
        label: "5.1 Surround",
        enabled: true,
        maxMinutes: "",
        price: "",
      },
      {
        id: "7.1",
        label: "7.1 Surround",
        enabled: false,
        maxMinutes: "",
        price: "",
      },
      {
        id: "atmos",
        label: "Dolby Atmos",
        enabled: false,
        maxMinutes: "",
        price: "",
      },
    ],
  },
});

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isBackendUuid(value?: string): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/** Collapse duplicate layout rows returned by repeated saves without layout ids. */
export { isEmptyServiceRateShell, isPackageOnlyServiceRate } from "@/lib/rental/serviceRates";

export function findServiceFieldForKey(serviceFields: any, formKey: string) {
  return findServiceFieldByFormKey(serviceFields, formKey);
}

export function stampServiceIds(
  services: Record<string, ServicePricing>,
  serviceFields: any,
  studioType: StudioType,
): Record<string, ServicePricing> {
  const next = { ...services };
  const staticServices = serviceConfig[studioType] ?? [];

  if (staticServices.length > 0) {
    for (const svc of staticServices) {
      const field = findServiceFieldForKey(serviceFields, svc.key);
      if (field?.id) {
        next[svc.key] = { ...next[svc.key], serviceId: field.id };
      }
    }
    return next;
  }

  for (const field of getServiceFieldResults(serviceFields)) {
    const code = (field.code || "").toLowerCase().trim();
    const formKey = normalizeFormServiceKey(code) || code;
    if (formKey && next[formKey] && field.id) {
      next[formKey] = { ...next[formKey], serviceId: field.id };
    }
  }

  return next;
}

function mapDeliverablesFromApi(items: unknown): ServicePricing["deliverables"] {
  const list = Array.isArray(items) ? items : [];
  return list.map((d: any) => ({
    id: d.id || crypto.randomUUID(),
    heading: d.name || d.heading || "",
    description: d.description || "",
    price: String(
      d.price ?? d.allocated_value ?? d.amount ?? "",
    ),
    isEditing: false,
  }));
}

function hydrateFieldsFromMetaData(
  fieldConfigs: DynamicFieldConfig[],
  fields: Record<string, string>,
  metaData?: Record<string, string> | null,
): Record<string, string> {
  const next = { ...fields };
  if (!metaData) return next;
  for (const config of fieldConfigs) {
    if (metaData[config.label] != null) {
      next[config.name] = String(metaData[config.label]);
    }
  }
  return next;
}

function findMixFormatIndex(
  mixFormats: MixFormatPricing[],
  variantEntry: any,
): number {
  const variantUuid = variantEntry?.variant?.id;
  const variantCode = resolveVariantCode(variantEntry);

  return mixFormats.findIndex((format) => {
    if (variantUuid && (format.id === variantUuid || format.variantId === variantEntry.id)) {
      return true;
    }
    if (variantCode && format.code === variantCode) return true;
    if (variantCode && VARIANT_CODE_TO_MIX_FORMAT_ID[variantCode] === format.id) {
      return true;
    }
    return false;
  });
}

function hydrateMixFormatFromVariantEntry(
  format: MixFormatPricing,
  variantEntry: any,
  serviceRate: any,
): MixFormatPricing {
  const rates = getVariantRateEntries(variantEntry, serviceRate);
  const hourlyRateObj = rates.find((r: any) => r.rate_type?.unit === "hour");
  const dayShiftRateObj = rates.find((r: any) => r.rate_type?.unit === "day");
  const perMinuteRateObj = rates.find((r: any) => r.rate_type?.unit === "minute");
  const perReelRateObj = rates.find((r: any) => r.rate_type?.unit === "reel");
  const discountsVal =
    perReelRateObj?.rate_type_discount || perReelRateObj?.discounts || [];
  const volumeDiscountTiers = discountsVal.map((d: any) => ({
    id: d.id || crypto.randomUUID(),
    quantity: String(d.value || ""),
    unit: "reels" as const,
    percentOff: String(d.discount_percent || ""),
  }));
  const deliverables = mapDeliverablesFromApi(
    variantEntry.service_deliverable || variantEntry.deliverables,
  );
  const moviePackage = resolveVariantFullMoviePackage(variantEntry);
  const variantUuid = variantEntry?.variant?.id;

  return {
    ...format,
    id: variantUuid || format.id,
    code: resolveVariantCode(variantEntry) || format.code,
    label: resolveVariantName(variantEntry) || format.label,
    enabled: true,
    variantId: variantEntry.id,
    hourlyRateId: hourlyRateObj?.id,
    dayShiftRateId: dayShiftRateObj?.id,
    perMinuteRateId: perMinuteRateObj?.id,
    perReelRateId: perReelRateObj?.id,
    fullMoviePricingId: moviePackage.fullMoviePricingId,
    hourlyRate: hourlyRateObj ? resolveRateEntryPrice(hourlyRateObj) : "",
    dayShiftRate: dayShiftRateObj ? resolveRateEntryPrice(dayShiftRateObj) : "",
    dayShiftDuration: dayShiftRateObj?.duration
      ? String(dayShiftRateObj.duration)
      : format.dayShiftDuration || "",
    perMinuteRate: perMinuteRateObj ? resolveRateEntryPrice(perMinuteRateObj) : "",
    perReelRate: perReelRateObj ? resolveRateEntryPrice(perReelRateObj) : "",
    fullPackageMaxDuration: moviePackage.fullPackageMaxDuration,
    fullPackageMaxDays: moviePackage.fullPackageMaxDays,
    fullPackagePrice: moviePackage.fullPackagePrice,
    fullPackageDiscount: String(
      variantEntry.bundle_discount ?? format.fullPackageDiscount ?? "",
    ),
    volumeDiscountTiers,
    deliverables,
  };
}

function hydrateMixServiceFromRate(
  service: ServicePricing,
  serviceRate: any,
): ServicePricing {
  const mixFormats = (service.mixFormats || []).map((format) => ({ ...format }));
  let hasEnabledFormat = false;

  for (const variantEntry of serviceRate.variant || []) {
    const formatIndex = findMixFormatIndex(mixFormats, variantEntry);
    if (formatIndex >= 0) {
      mixFormats[formatIndex] = hydrateMixFormatFromVariantEntry(
        mixFormats[formatIndex],
        variantEntry,
        serviceRate,
      );
      hasEnabledFormat = true;
      continue;
    }

    mixFormats.push(
      hydrateMixFormatFromVariantEntry(
        {
          id: variantEntry?.variant?.id || variantEntry.id || crypto.randomUUID(),
          code: resolveVariantCode(variantEntry),
          label: resolveVariantName(variantEntry),
          enabled: true,
          isCustom: !variantEntry?.variant?.id,
          hourlyRate: "",
          dayShiftRate: "",
          dayShiftDuration: "8",
          perMinuteRate: "",
          perReelRate: "",
          fullPackagePrice: "",
          fullPackageMaxDuration: "",
          volumeDiscountTiers: [],
          deliverables: [],
        },
        variantEntry,
        serviceRate,
      ),
    );
    hasEnabledFormat = true;
  }

  return {
    ...service,
    enabled: hasEnabledFormat || service.enabled,
    mixFormats,
  };
}

function hydrateSuiteSectionsFromServiceRate(
  sections: DynamicSuiteSection[] | undefined,
  serviceRate: any,
): DynamicSuiteSection[] | undefined {
  if (!sections?.length) return sections;
  const apiRates = getPlainServiceRateEntries(serviceRate);

  return sections.map((section) => {
    const rateRow = apiRates.find(
      (row: any) => row.rate_type?.id === section.rateTypeId,
    );
    if (!rateRow) {
      return { ...section, enabled: false };
    }

    const nestedVariants = section.nestedVariants?.map((nested) => {
      const apiNested = (rateRow.variant || []).find(
        (row: any) =>
          row.variant?.id === nested.id || row.variant?.code === nested.code,
      );
      if (!apiNested) {
        return { ...nested, enabled: false };
      }
      return {
        ...nested,
        enabled: true,
        variantRowId: apiNested.id,
        allocatedValue: resolveRateEntryPrice(apiNested),
        fields: hydrateFieldsFromMetaData(
          nested.fieldConfigs,
          nested.fields,
          apiNested.meta_data,
        ),
      };
    });

    // Append custom variants from the API that aren't part of the default list
    const customVariants: typeof nestedVariants = [];
    for (const row of rateRow.variant || []) {
      const isKnown = section.nestedVariants?.some(
        (n) => row.variant?.id === n.id || row.variant?.code === n.code,
      );
      if (!isKnown) {
        customVariants.push({
          id: row.variant?.id || crypto.randomUUID(),
          code: resolveVariantCode(row) || "",
          name: resolveVariantName(row) || "Custom Section",
          enabled: true,
          isCustom: true,
          variantRowId: row.id,
          allocatedValue: resolveRateEntryPrice(row),
          fields: hydrateFieldsFromMetaData(
            section.fieldConfigs,
            {},
            row.meta_data,
          ),
          fieldConfigs: section.fieldConfigs,
        });
      }
    }

    const finalNestedVariants = nestedVariants
      ? [...nestedVariants, ...customVariants]
      : customVariants.length > 0
        ? customVariants
        : nestedVariants;

    return {
      ...section,
      enabled: true,
      rateRowId: rateRow.id,
      allocatedValue: resolveRateEntryPrice(rateRow),
      fields: hydrateFieldsFromMetaData(
        section.fieldConfigs,
        section.fields,
        rateRow.meta_data,
      ),
      nestedVariants: finalNestedVariants,
    };
  });
}

function hydratePlainServiceFromRate(
  service: ServicePricing,
  serviceRate: any,
): ServicePricing {
  const rates = getPlainServiceRateEntries(serviceRate);
  const hourlyRateObj = findRateEntryByUnit(rates, "hour");
  const dayShiftRateObj = findRateEntryByUnit(rates, "day");
  const perMinuteRateObj = findRateEntryByUnit(rates, "minute");
  const perReelRateObj = findRateEntryByUnit(rates, "reel");

  const isMinuteReel = service.rateType === "minute_reel";
  const discountRateObj = isMinuteReel ? perReelRateObj : dayShiftRateObj;
  const discountsVal =
    discountRateObj?.rate_type_discount || discountRateObj?.discounts || [];
  const volumeDiscountTiers = discountsVal.map((d: any) => ({
    id: d.id || crypto.randomUUID(),
    days: String(d.value || ""),
    percentOff: String(d.discount_percent || ""),
  }));

  return {
    ...service,
    hourlyRateId: hourlyRateObj?.id,
    dayShiftRateId: dayShiftRateObj?.id,
    perMinuteRateId: perMinuteRateObj?.id,
    perReelRateId: perReelRateObj?.id,
    hourlyRate: hourlyRateObj ? resolveRateEntryPrice(hourlyRateObj) : "",
    dayShiftRate: dayShiftRateObj ? resolveRateEntryPrice(dayShiftRateObj) : "",
    dayShiftDuration: dayShiftRateObj?.duration
      ? String(dayShiftRateObj.duration)
      : service.dayShiftDuration || "8",
    perMinuteRate: perMinuteRateObj ? resolveRateEntryPrice(perMinuteRateObj) : "",
    perReelRate: perReelRateObj ? resolveRateEntryPrice(perReelRateObj) : "",
    volumeDiscountTiers,
  };
}

/** Map a saved service_rates row onto add-studio form state (edit hydration). */
export function hydrateServiceRateFromApi(
  service: ServicePricing,
  serviceRate: any,
  formKey: string,
  serviceFields: unknown,
): ServicePricing {
  const field = findServiceFieldForKey(serviceFields, formKey);
  const renderMode = getServiceRenderMode(field);

  const hydrated: ServicePricing = {
    ...service,
    enabled: true,
    serviceRateId: serviceRate.id,
    deliverables: mapDeliverablesFromApi(
      serviceRate.service_deliverable || serviceRate.deliverables,
    ),
    fullPackageMaxDuration: String(serviceRate.full_movie_hour || ""),
    fullPackageMaxDays: String(serviceRate.full_movie_days || ""),
    fullPackagePrice: String(serviceRate.full_movie_price || ""),
    fullPackageDiscount: String(
      serviceRate.bundle_discount ?? service.fullPackageDiscount ?? "",
    ),
  };

  if (service.rateType === "mix_master" || renderMode === "service_variants") {
    return hydrateMixServiceFromRate(hydrated, serviceRate);
  }

  if (
    (formKey === "full_suite" || formKey === "full_suite_video") &&
    renderMode === "suite_sections"
  ) {
    return {
      ...hydrated,
      suiteSections: hydrateSuiteSectionsFromServiceRate(
        service.suiteSections,
        serviceRate,
      ),
    };
  }

  return hydratePlainServiceFromRate(hydrated, serviceRate);
}

export function assignOrphanServiceRates(
  initialServices: Record<string, ServicePricing>,
  serviceRates: any[],
  studioType: StudioType,
  mappedSubTypes: string[],
  assignedRateIds: Set<string>,
): void {
  const categoryCode = studioType === "Audio" ? "audio_studio" : "video_studio";

  const subtypeToKey: Record<string, string> = {};
  serviceConfig[studioType].forEach((svc, index) => {
    const subTypeValue = subtypeDetailConfig[studioType][index]?.value;
    if (subTypeValue) subtypeToKey[subTypeValue] = svc.key;
  });

  const pendingKeys = mappedSubTypes
    .map((subType) => subtypeToKey[subType])
    .filter(
      (key): key is string =>
        Boolean(key) &&
        Boolean(initialServices[key]) &&
        !initialServices[key]?.serviceRateId,
    );

  // When mix variant rows were lost on save, keep the service selected via empty shell rows.
  if (mappedSubTypes.includes("Mix & Mastering")) {
    const mixKey = "mix_mastering";
    if (initialServices[mixKey] && !initialServices[mixKey]?.serviceRateId) {
      const emptyShell = serviceRates.find(
        (sr) =>
          !assignedRateIds.has(sr.id) &&
          !resolveServiceRateCode(sr) &&
          isEmptyServiceRateShell(sr),
      );
      if (emptyShell) {
        initialServices[mixKey] = {
          ...initialServices[mixKey],
          enabled: true,
          serviceRateId: emptyShell.id,
        };
        assignedRateIds.add(emptyShell.id);
      }
    }
  }

  const pendingOrphans = serviceRates
    .filter((sr) => !assignedRateIds.has(sr.id) && !resolveServiceRateCode(sr))
    .filter((sr) => !isEmptyServiceRateShell(sr))
    .sort(
      (a, b) =>
        parseFloat(String(a.full_movie_price || "0")) -
        parseFloat(String(b.full_movie_price || "0")),
    );

  pendingOrphans.forEach((sr, idx) => {
    const inferred = inferOrphanServiceFormKey(sr, categoryCode);
    const pendingKeySet = new Set(pendingKeys);
    const key =
      inferred && pendingKeySet.has(inferred) ? inferred : pendingKeys[idx];
    if (!key || initialServices[key]?.serviceRateId) return;

    const deliverablesVal = sr.service_deliverable || sr.deliverables || [];
    const deliverables = deliverablesVal.map((d: any) => ({
      id: d.id || crypto.randomUUID(),
      heading: d.name || d.heading || "",
      description: d.description || "",
      price: String(d.price ?? d.allocated_value ?? d.amount ?? ""),
      isEditing: false,
    }));

    initialServices[key] = {
      ...initialServices[key],
      enabled: true,
      serviceRateId: sr.id,
      fullPackageMaxDuration: String(sr.full_movie_hour || ""),
      fullPackageMaxDays: String(sr.full_movie_days || ""),
      fullPackagePrice: String(sr.full_movie_price || ""),
      deliverables,
    };
    assignedRateIds.add(sr.id);
  });
}

export function dedupeLayoutsByName<T extends { name?: string; title?: string }>(
  layouts: T[],
): T[] {
  const seen = new Set<string>();
  return layouts.filter((layout) => {
    const name = layout.title || layout.name || "";
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}

export {
  parseLayoutFieldData,
  serializeLayoutFieldData,
  serializeLayoutPayload,
} from "@/lib/rental/layouts";

function appendSuiteSectionMetaData(
  formData: FormData,
  pathPrefix: string,
  fields: Record<string, string>,
  fieldConfigs: DynamicFieldConfig[],
) {
  for (const config of fieldConfigs) {
    const value = fields[config.name];
    if (value != null && String(value).trim() !== "") {
      formData.append(
        `${pathPrefix}[meta_data][${config.label}]`,
        String(value),
      );
    }
  }
}

/** Mix variant nested pricing uses `[price]` on write (Postman); GET may return `allocated_value`. */
function appendMixPricingAmount(formData: FormData, path: string, amount: string) {
  formData.append(`${path}[price]`, amount);
}

function appendSuiteServicePricing(
  formData: FormData,
  pricingIndex: number,
  service: ServicePricing,
) {
  const enabledSections = (service.suiteSections ?? []).filter(
    (section) => section.enabled,
  );
  let rateTypeIndex = 0;

  for (const section of enabledSections) {
    if (!section.rateTypeId) continue;

    const basePath = `pricing[${pricingIndex}][rate_types][${rateTypeIndex}]`;

    formData.append(`${basePath}[rate_type]`, section.rateTypeId);

    const allocatedValue = String(section.allocatedValue ?? "").trim();
    if (allocatedValue) {
      formData.append(`${basePath}[allocated_value]`, allocatedValue);
    }

    appendSuiteSectionMetaData(
      formData,
      basePath,
      section.fields,
      section.fieldConfigs,
    );

    const enabledVariants = (section.nestedVariants ?? []).filter(
      (variant) => variant.enabled,
    );
    let variantIndex = 0;

    for (const variant of enabledVariants) {
      const variantPath = `${basePath}[variant][${variantIndex}]`;

      // Postman POST omits nested variant [id]; PATCH 500s when this id is sent
      // (`StudioServiceRate` has no `studio_service_variant`). Match by variant UUID.
      const variantUuid = variant.isCustom ? "" : variant.id || "";
      formData.append(`${variantPath}[variant]`, variantUuid);

      // For custom variants, send the user-entered name in a separate [name] field
      if (variant.isCustom && variant.name) {
        formData.append(`${variantPath}[name]`, variant.name);
      }

      const variantAllocated = String(variant.allocatedValue ?? "").trim();
      if (variantAllocated) {
        formData.append(`${variantPath}[allocated_value]`, variantAllocated);
      }

      appendSuiteSectionMetaData(
        formData,
        variantPath,
        variant.fields,
        variant.fieldConfigs,
      );
      variantIndex++;
    }

    rateTypeIndex++;
  }
}

function resolveMixFormatVariantUuid(
  format: MixFormatPricing,
  requiredService: ServiceFieldRow | undefined,
): string | null {
  if (format.isCustom) {
    return "";
  }

  const variants = requiredService?.variant ?? [];
  if (isBackendUuid(format.id)) {
    const match = variants.find((item) => item.id === format.id);
    return match?.id ?? format.id;
  }

  const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[format.id];
  const byCode = variants.find((item) => item.code === variantCode);
  if (byCode?.id) return byCode.id;

  return null;
}

function appendServiceDeliverables(
  formData: FormData,
  pricingIndex: number,
  deliverables: ServicePricing["deliverables"],
  pathPrefix = `pricing[${pricingIndex}]`,
) {
  deliverables?.forEach((deliverable, j) => {
    formData.append(
      `${pathPrefix}[deliverables][${j}][name]`,
      deliverable.heading,
    );
    formData.append(
      `${pathPrefix}[deliverables][${j}][description]`,
      deliverable.description,
    );
    formData.append(
      `${pathPrefix}[deliverables][${j}][price]`,
      deliverable.price,
    );
  });
}

function appendBundleDiscount(
  formData: FormData,
  pricingIndex: number,
  discount?: string,
) {
  const raw = String(discount ?? "").trim();
  if (raw === "") return;
  const value = String(parseDiscountPercent(raw));
  formData.append(`pricing[${pricingIndex}][bundle_discount]`, value);
}

function appendVariantBundleDiscount(
  formData: FormData,
  pricingIndex: number,
  variantIndex: number,
  discount?: string,
) {
  const raw = String(discount ?? "").trim();
  if (raw === "") return;
  const value = String(parseDiscountPercent(raw));
  formData.append(
    `pricing[${pricingIndex}][variant][${variantIndex}][bundle_discount]`,
    value,
  );
}

export const buildFormData = (data: any, serviceFields: any, isEdit = false): FormData => {
  const formData = new FormData();

  // 🟢 Basic Details
  formData.append("rental_item[category]", data.studioType);
  formData.append("rental_item[name]", data.name);
  formData.append("rental_item[description]", data.about);
  formData.append("rental_item[city]", data.location);
  formData.append("rental_item[state]", data.studioState);
  data.gst !== null && formData.append("rental_item[campaign_tax]", data.gst);
  formData.append("response_time", data.responseTime);
  formData.append("established_year", data.establishedYear);
  formData.append("rental_item[map_link]", data.mapLink || "");

  // 🟡 Arrays — persist enabled service subtypes alongside workflow integrations
  const allTags = [
    ...new Set([...(data.subType || []), ...(data.selectedIntegrations || [])]),
  ];
  formData.append("tags", JSON.stringify(allTags));
  formData.append("amenities", JSON.stringify(data.features));

  // 🔵 Layouts — each row is a JSON object under layouts[i] (Postman/API shape)
  data.equipmentSections.forEach((section: any, i: number) => {
    const layoutPayload = serializeLayoutPayload(section, {
      includeId: isEdit && isBackendUuid(section.id),
    });
    formData.append(`layouts[${i}]`, JSON.stringify(layoutPayload));
  });

  let imageIndex = 0;
  let existingImageIndex = 0;
  data?.photos?.forEach((photo: any) => {
    if (photo?.file) {
      formData.append(`images[${imageIndex}]`, photo.file);
      imageIndex++;
    } else if (photo?.id) {
      formData.append(`existing_images[${existingImageIndex}]`, photo.id);
      existingImageIndex++;
    }
  });

  // 🔴 Pricing (services)
  let pricingIndex = 0;

  Object.entries(data.services).forEach(([key, service]: any) => {
    if (!service.enabled) return;
    const requiredService = findServiceFieldForKey(serviceFields, key) as
      | ServiceFieldRow
      | undefined;
    const renderMode = getServiceRenderMode(requiredService);
    const useSuiteSections =
      renderMode === "suite_sections" && (service.suiteSections?.length ?? 0) > 0;

    const rateType = (unit: string) =>
      findServiceFieldRateTypeId(requiredService, unit);

    const serviceId = requiredService?.id || service.serviceId;
    if (!serviceId) {
      console.warn(
        `[buildFormData] Missing service id for enabled service "${key}". Pricing will not link to a service.`,
      );
    } else {
      formData.append(`pricing[${pricingIndex}][service]`, serviceId);
    }

    if (isEdit && isBackendUuid(service.serviceRateId)) {
      formData.append(`pricing[${pricingIndex}][id]`, service.serviceRateId);
    }

    if (service.rateType === "mix_master") {
      const enabledFormats =
        service.mixFormats?.filter((format: any) => format.enabled) || [];
      let variantIndex = 0;

      enabledFormats.forEach((format: any) => {
        const variantUuid = resolveMixFormatVariantUuid(format, requiredService);
        if (variantUuid === null) return;

        formData.append(
          `pricing[${pricingIndex}][variant][${variantIndex}][variant]`,
          variantUuid,
        );

        // For custom mix formats, send the user-entered label in a separate [name] field
        if (format.isCustom && format.label) {
          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][name]`,
            format.label,
          );
        }

        const rateTypeId = (unit: string) =>
          findServiceFieldRateTypeId(requiredService, unit);

        const rateTypes: Array<{
          duration?: any;
          rate_type?: string;
          price: string;
          unit: string;
          id?: string;
        }> = [];

        if (format.hourlyRate) {
          rateTypes.push({
            rate_type: rateTypeId("hour"),
            price: format.hourlyRate,
            unit: "hour",
            id: format.hourlyRateId,
          });
        }

        if (format.dayShiftRate) {
          rateTypes.push({
            rate_type: rateTypeId("day"),
            price: format.dayShiftRate,
            unit: "day",
            id: format.dayShiftRateId,
            duration: format.dayShiftDuration,
          });
        }

        if (format.perMinuteRate) {
          rateTypes.push({
            rate_type: rateTypeId("minute"),
            price: format.perMinuteRate,
            unit: "minute",
            id: format.perMinuteRateId,
          });
        }

        if (format.perReelRate) {
          rateTypes.push({
            rate_type: rateTypeId("reel"),
            price: format.perReelRate,
            unit: "reel",
            id: format.perReelRateId,
          });
        }

        let variantPricingIndex = 0;
        rateTypes.forEach((rate) => {
          if (!rate.rate_type) return;

          const pricingPath = `pricing[${pricingIndex}][variant][${variantIndex}][pricing][${variantPricingIndex}]`;

          // Nested pricing row [id] omitted on PATCH — backend update path expects
          // StudioServiceVariant, not StudioServiceRate (see Postman POST shape).
          formData.append(`${pricingPath}[rate_type]`, rate.rate_type);
          appendMixPricingAmount(formData, pricingPath, rate.price);
          if (rate.duration) {
            formData.append(`${pricingPath}[duration]`, rate.duration);
          }

          if (rate.unit === "reel") {
            format.volumeDiscountTiers?.forEach((discount: any, j: number) => {
              formData.append(
                `${pricingPath}[discounts][${j}][discount_percent]`,
                discount.percentOff,
              );
              formData.append(
                `${pricingPath}[discounts][${j}][value]`,
                discount.quantity,
              );
            });
          }

          variantPricingIndex++;
        });

        const variantPath = `pricing[${pricingIndex}][variant][${variantIndex}]`;

        if (format.fullPackageMaxDuration) {
          formData.append(
            `${variantPath}[full_movie_hour]`,
            format.fullPackageMaxDuration,
          );
        }

        if (format.fullPackageMaxDays) {
          formData.append(
            `${variantPath}[full_movie_days]`,
            format.fullPackageMaxDays,
          );
        }

        if (format.fullPackagePrice) {
          formData.append(
            `${variantPath}[full_movie_price]`,
            format.fullPackagePrice,
          );
        }

        appendVariantBundleDiscount(
          formData,
          pricingIndex,
          variantIndex,
          format.fullPackageDiscount,
        );

        format.deliverables?.forEach((deliverable: any, j: number) => {
          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][deliverables][${j}][name]`,
            deliverable.heading,
          );
          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][deliverables][${j}][description]`,
            deliverable.description,
          );
          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][deliverables][${j}][price]`,
            deliverable.price,
          );
        });

        variantIndex++;
      });

      appendServiceDeliverables(
        formData,
        pricingIndex,
        service.deliverables,
      );
      pricingIndex++;
      return;
    }

    if (useSuiteSections) {
      appendSuiteServicePricing(formData, pricingIndex, service);
      appendBundleDiscount(formData, pricingIndex, service.fullPackageDiscount);
      appendServiceDeliverables(
        formData,
        pricingIndex,
        service.deliverables,
      );
      pricingIndex++;
      return;
    }

    // Full movie package (plain / minute_reel services — not Full Suite)
    if (service.fullPackagePrice) {
      const fullMovieDuration = String(service.fullPackageMaxDuration ?? "").trim();
      if (fullMovieDuration) {
        formData.append(
          `pricing[${pricingIndex}][full_movie_hour]`,
          fullMovieDuration,
        );
      }
      const fullMovieDays = String(service.fullPackageMaxDays ?? "").trim();
      if (fullMovieDays) {
        formData.append(
          `pricing[${pricingIndex}][full_movie_days]`,
          fullMovieDays,
        );
      }
      formData.append(
        `pricing[${pricingIndex}][full_movie_price]`,
        service.fullPackagePrice,
      );
    }

    appendBundleDiscount(formData, pricingIndex, service.fullPackageDiscount);

    // Rate Types
    const rateTypes = [];

    if (service.hourlyRate) {
      rateTypes.push({
        rate_type: rateType("hour"),
        price: service.hourlyRate,
        unit: "hour",
        id: service.hourlyRateId,
      });
    }

    if (service.dayShiftRate) {
      rateTypes.push({
        rate_type: rateType("day"),
        price: service.dayShiftRate,
        unit: "day",
        id: service.dayShiftRateId,
        duration: service.dayShiftDuration,
      });
    }

    if (service.perMinuteRate) {
      rateTypes.push({
        rate_type: rateType("minute"),
        price: service.perMinuteRate,
        unit: "minute",
        id: service.perMinuteRateId,
      });
    }

    if (service.perReelRate) {
      rateTypes.push({
        rate_type: rateType("reel"),
        price: service.perReelRate,
        unit: "reel",
        id: service.perReelRateId,
      });
    }

    let rateTypeIndex = 0;
    rateTypes.forEach((rate: any) => {
      if (rate.rate_type) {
        const basePath = `pricing[${pricingIndex}][rate_types][${rateTypeIndex}]`;
        if (isEdit && isBackendUuid(rate.id)) {
          formData.append(`${basePath}[id]`, rate.id);
        }
        formData.append(`${basePath}[rate_type]`, rate.rate_type);
        formData.append(`${basePath}[price]`, rate.price);
        if (rate.duration) {
          formData.append(`${basePath}[duration]`, rate.duration);
        }
        rateTypeIndex++;
      }
    });

    // Volume discounts: day shift for standard services, reels for minute/reel services
    const discountRateTypeIndex = rateTypes.findIndex((rate) => {
      if (service.rateType === "minute_reel") {
        return rate.unit === "reel" && rate.rate_type;
      }
      return rate.unit === "day" && rate.rate_type;
    });
    if (discountRateTypeIndex >= 0) {
      service.volumeDiscountTiers?.forEach((d: any, j: number) => {
        formData.append(
          `pricing[${pricingIndex}][rate_types][${discountRateTypeIndex}][discounts][${j}][discount_percent]`,
          d.percentOff,
        );
        formData.append(
          `pricing[${pricingIndex}][rate_types][${discountRateTypeIndex}][discounts][${j}][value]`,
          d.days,
        );
      });
    }

    appendServiceDeliverables(
      formData,
      pricingIndex,
      service.deliverables,
    );

    pricingIndex++;
  });

  let servicesIndex = 0;
  Object.entries(data.services).forEach(([key, service]: any) => {
    if (!service.enabled) return;
    const requiredService = findServiceFieldForKey(serviceFields, key);
    const serviceId = requiredService?.id || service.serviceId;
    if (serviceId) {
      formData.append(`services[${servicesIndex}]`, serviceId);
      servicesIndex++;
    }
  });

  // 🟣 Policies
  data.policies.forEach((p: any, i: number) => {
    formData.append(`policy[${i}][title]`, p.heading);
    formData.append(`policy[${i}][description]`, p.details);
  });

  return formData;
};

export function buildSectionsFromConfig(
  type: StudioType,
  services: string[],
): DynSection[] {
  const serviceEquipment = equipmentByServiceConfig[type];
  if (!serviceEquipment) return [];
  const sections: DynSection[] = [];
  const seenTitles = new Set<string>();
  for (const service of services) {
    const containers = serviceEquipment[service] || [];
    for (const container of containers) {
      if (!seenTitles.has(container.title)) {
        seenTitles.add(container.title);
        sections.push({
          id: genId(),
          title: container.title,
          subtitle: container.subtitle,
          fields: container.specs.map((s) => ({
            id: genId(),
            label: s.label,
            value: s.defaultValue,
          })),
          isCollapsed: false,
        });
      }
    }
  }
  return sections;
}

export function generateMockBookings(studioId: string): Booking[] {
  const clients = [
    {
      name: "Rahul Verma",
      email: "rahul@sonicsphere.in",
      phone: "+91 98765 43210",
      company: "Sonic Sphere Productions",
      project: "Album Mastering — Midnight Echoes",
    },
    {
      name: "Priya Deshmukh",
      email: "priya@vizcraft.co",
      phone: "+91 87654 32109",
      company: "VizCraft Studios",
      project: "TV Commercial — Tata Motors",
    },
    {
      name: "Arjun Mehta",
      email: "arjun@cinelux.in",
      phone: "+91 76543 21098",
      company: "CineLux Films",
      project: "Feature Film Post — Dharavi Dreams",
    },
    {
      name: "Sneha Iyer",
      email: "sneha@audiomint.com",
      phone: "+91 65432 10987",
      company: "AudioMint",
      project: "Podcast Recording — Tech Untold S3",
    },
    {
      name: "Vikram Singh",
      email: "vikram@pixelforge.co",
      phone: "+91 54321 09876",
      company: "PixelForge VFX",
      project: "VFX Compositing — Mythic Wars",
    },
    {
      name: "Ananya Das",
      email: "ananya@storyarc.in",
      phone: "+91 43210 98765",
      company: "StoryArc Media",
      project: "Documentary Score — Ganges Rising",
    },
    {
      name: "Kabir Joshi",
      email: "kabir@beatlab.in",
      phone: "+91 32109 87654",
      company: "BeatLab Records",
      project: "Hip-Hop EP — Street Cipher",
    },
    {
      name: "Meera Patel",
      email: "meera@adwave.co",
      phone: "+91 21098 76543",
      company: "AdWave Digital",
      project: "Radio Jingle — Flipkart Diwali",
    },
    {
      name: "Rohan Kapoor",
      email: "rohan@skyline.film",
      phone: "+91 10987 65432",
      company: "Skyline Productions",
      project: "Web Series ADR — Broken Silence",
    },
    {
      name: "Divya Sharma",
      email: "divya@harmonic.in",
      phone: "+91 99887 76655",
      company: "Harmonic Audio",
      project: "Audiobook — The Last Monsoon",
    },
  ];

  const engineers = [
    "Sanjay K.",
    "Ritika M.",
    "Farhan A.",
    "Kavitha S.",
    "Aditya R.",
  ];

  const statuses: BookingStatus[] = [
    "Confirmed",
    "Pending",
    "Completed",
    "Cancelled",
    "In Progress",
  ];
  const payStatuses: PaymentStatus[] = [
    "Paid",
    "Pending",
    "Partial",
    "Refunded",
  ];

  const dates = [
    "2026-02-03",
    "2026-02-05",
    "2026-02-07",
    "2026-02-08",
    "2026-02-10",
    "2026-02-11",
    "2026-02-12",
    "2026-02-14",
    "2026-02-16",
    "2026-02-18",
    "2026-02-20",
    "2026-02-22",
    "2026-02-24",
  ];

  const timeSlots = [
    { start: "09:00 AM", end: "12:00 PM", dur: "3 hrs" },
    { start: "10:00 AM", end: "02:00 PM", dur: "4 hrs" },
    { start: "01:00 PM", end: "05:00 PM", dur: "4 hrs" },
    { start: "02:00 PM", end: "06:00 PM", dur: "4 hrs" },
    { start: "06:00 PM", end: "10:00 PM", dur: "4 hrs" },
    { start: "09:00 AM", end: "06:00 PM", dur: "9 hrs" },
    { start: "10:00 AM", end: "01:00 PM", dur: "3 hrs" },
    { start: "03:00 PM", end: "08:00 PM", dur: "5 hrs" },
  ];

  const amounts = [
    3500, 7000, 10500, 14000, 15000, 28000, 31500, 45000, 60000, 80000,
  ];

  const notes = [
    "Client requested additional vocal booth setup. Engineer Sanjay confirmed.",
    "Full-day block with catering included. Priority client — handle with care.",
    "Rescheduled from Feb 1. Client needs Dolby Atmos room specifically.",
    "First-time client. Referred by Priya Deshmukh. Offer 10% introductory discount.",
    "Recurring weekly session. Auto-renews until March end.",
    "Late cancellation — 50% cancellation fee applied per policy.",
    "Equipment rental add-on: Neumann U87 + Apollo Twin. Added to invoice.",
    "Post-production mixing session. Client bringing external hard drive with stems.",
    "Live recording session. 6-piece band. Additional mics reserved.",
    "",
  ];

  // Generate deterministic bookings based on studioId hash
  const seed = studioId
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const count = 8 + (seed % 5); // 8–12 bookings per studio

  return Array.from({ length: count }, (_, i) => {
    const idx = (seed + i * 7) % clients.length;
    const client = clients[idx];
    const timeSlot = timeSlots[(seed + i * 3) % timeSlots.length];
    const status =
      i === 0
        ? "In Progress"
        : i < 3
          ? "Confirmed"
          : statuses[(seed + i * 5) % statuses.length];
    const payStat =
      status === "Cancelled"
        ? "Refunded"
        : status === "Completed"
          ? "Paid"
          : payStatuses[(seed + i * 2) % payStatuses.length];
    const amt = amounts[(seed + i * 4) % amounts.length];

    return {
      id: `BKG-${studioId.replace("STD-", "")}${String(i + 1).padStart(2, "0")}`,
      studioId,
      clientName: client.name,
      clientEmail: client.email,
      clientPhone: client.phone,
      clientCompany: client.company,
      projectName: client.project,
      date: dates[i % dates.length],
      startTime: timeSlot.start,
      endTime: timeSlot.end,
      duration: timeSlot.dur,
      amount: `₹${amt.toLocaleString("en-IN")}`,
      amountNum: amt,
      status,
      paymentStatus: payStat,
      notes: notes[(seed + i) % notes.length],
      createdAt: `2026-01-${String(15 + (i % 15)).padStart(2, "0")}`,
      engineer: engineers[(seed + i) % engineers.length],
    };
  });
}
