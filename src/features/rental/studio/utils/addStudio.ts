import { useGetServicesField, useRentalCategories } from "../api/queries";
import {
  baseService,
  equipmentByServiceConfig,
  genId,
  serviceConfig,
} from "../config/addStudio";
import { MIX_FORMAT_ID_TO_VARIANT_CODE, findMoviePackageRateType } from "@/lib/rental/mixMastering";
import {
  normalizeFormServiceKey,
  resolveServiceRateCode,
} from "@/lib/rental/serviceRates";
import {
  Booking,
  BookingStatus,
  DynSection,
  PaymentStatus,
  ServicePricing,
  StudioType,
  subtypeDetailConfig,
} from "../types/addStudio";

export const buildServiceConfig = (type: StudioType) => {
  const init: Record<string, ServicePricing> = {};
  serviceConfig[type].forEach((s) => {
    const isMixMaster = type === "Audio" && s.key === "mix_mastering";
    const isMinuteReel =
      (type === "Audio" && s.key === "sound_design") ||
      (type === "Video" && s.key === "di_colourist");
    const isFullSuite =
      (type === "Audio" && s.key === "full_suite") ||
      s.key === "full_suite_video" ||
      s.key === "fullPipeline";

    init[s.key] = {
      enabled: false,
      rateType: isMixMaster
        ? "mix_master"
        : isMinuteReel
          ? "minute_reel"
          : "standard",
      hourlyRate: "",
      dayShiftRate: "",
      dayShiftDuration: "8",
      perMinuteRate: "",
      perReelRate: "",
      volumeDiscountTiers: [],
      fullPackageMaxDuration: "",
      fullPackagePrice: "",
      fullPackageDiscount: "",
      deliverables: [],
      mixFormats: isMixMaster
        ? [
            {
              id: "5.1",
              label: "5.1 Surround",
              enabled: false,
              hourlyRate: "",
              dayShiftRate: "",
              dayShiftDuration: "8",
              perMinuteRate: "",
              perReelRate: "",
              fullPackagePrice: "",
              fullPackageMaxDuration: "",
              fullPackageDiscount: "",
              volumeDiscountTiers: [],
              deliverables: [],
            },
            {
              id: "7.1",
              label: "7.1 Surround",
              enabled: false,
              hourlyRate: "",
              dayShiftRate: "",
              dayShiftDuration: "8",
              perMinuteRate: "",
              perReelRate: "",
              fullPackagePrice: "",
              fullPackageMaxDuration: "",
              fullPackageDiscount: "",
              volumeDiscountTiers: [],
              deliverables: [],
            },
            {
              id: "atmos",
              label: "Dolby Atmos",
              enabled: false,
              hourlyRate: "",
              dayShiftRate: "",
              dayShiftDuration: "8",
              perMinuteRate: "",
              perReelRate: "",
              fullPackagePrice: "",
              fullPackageMaxDuration: "",
              fullPackageDiscount: "",
              volumeDiscountTiers: [],
              deliverables: [],
            },
          ]
        : [],
      fullSuiteConfig: isFullSuite
        ? type === "Audio"
          ? {
              dubbing: {
                enabled: true,
                includedHours: "",
                includedDays: "",
                price: "",
              },
              songRecording: { enabled: true, songCount: "", price: "" },
              soundDesign: { enabled: true, maxMinutes: "", price: "" },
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
            }
          : type === "Video"
            ? {
                offlineEditing: { enabled: true, totalHours: "", price: "" },
                diColorGrading: { enabled: true, totalMinutes: "", price: "" },
              }
            : undefined
        : undefined,
    };
  });

  return init;
};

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
export function isEmptyServiceRateShell(serviceRate: any): boolean {
  return (
    (!serviceRate?.rates || serviceRate.rates.length === 0) &&
    (!serviceRate?.variant || serviceRate.variant.length === 0) &&
    (!serviceRate?.service_deliverable || serviceRate.service_deliverable.length === 0) &&
    !serviceRate?.full_movie_price &&
    !serviceRate?.full_movie_hour
  );
}

export function findServiceFieldForKey(serviceFields: any, formKey: string) {
  return serviceFields?.data?.results?.find((item: any) =>
    serviceFieldMatchesFormKey(item, formKey),
  );
}

function serviceFieldMatchesFormKey(item: any, formKey: string): boolean {
  const code = (item?.code || "").toLowerCase().trim();
  if (normalizeFormServiceKey(code) === formKey) return true;

  if (formKey === "mix_mastering") {
    return code === "mix_mastering" || code === "mixing";
  }
  if (formKey === "voice_dialogue") {
    return code === "voice_dialogue" || code === "dubbing";
  }
  if (formKey === "sound_design") {
    return code === "sound_design" || code === "sfx";
  }
  if (formKey === "di_colourist") {
    if (code === "di_colourist" || code === "di") return true;
    if (/color|colour|colourist|grading/.test(code)) return true;
  }
  if (formKey === "full_suite_video") {
    return code === "full_suite_video" || code === "full_suite" || code === "vfx";
  }
  if (code === formKey) return true;

  const name = (item?.name || "").toLowerCase();
  if (formKey === "di_colourist" && /di|color|colour|colourist|grading/.test(name)) {
    return true;
  }
  if (formKey === "editing" && /edit/.test(name)) return true;
  if (formKey === "full_suite_video" && /full|suite|vfx/.test(name)) return true;

  return false;
}

export function stampServiceIds(
  services: Record<string, ServicePricing>,
  serviceFields: any,
  studioType: StudioType,
): Record<string, ServicePricing> {
  const next = { ...services };
  for (const svc of serviceConfig[studioType]) {
    const field = findServiceFieldForKey(serviceFields, svc.key);
    if (field?.id) {
      next[svc.key] = { ...next[svc.key], serviceId: field.id };
    }
  }
  return next;
}

export function isPackageOnlyServiceRate(serviceRate: any): boolean {
  return Boolean(
    serviceRate?.full_movie_price &&
      (serviceRate?.service_deliverable?.length || 0) > 0 &&
      (!serviceRate?.rates || serviceRate.rates.length === 0) &&
      (!serviceRate?.variant || serviceRate.variant.length === 0),
  );
}

export function inferOrphanServiceFormKey(
  serviceRate: any,
  studioType: StudioType,
  selectedSubTypes: string[],
): string | undefined {
  if (isEmptyServiceRateShell(serviceRate)) {
    if (selectedSubTypes.includes("Mix & Mastering")) return "mix_mastering";
    return undefined;
  }

  if (isPackageOnlyServiceRate(serviceRate)) {
    const hasDI = selectedSubTypes.some((s) =>
      /di|colourist|color|colour|grading/i.test(s),
    );
    const hasFull = selectedSubTypes.some((s) => /full/i.test(s));

    if (hasDI && !hasFull) return "di_colourist";
    if (hasFull && !hasDI) {
      return studioType === "Audio" ? "full_suite" : "full_suite_video";
    }
    return undefined;
  }

  return undefined;
}

export function assignOrphanServiceRates(
  initialServices: Record<string, ServicePricing>,
  serviceRates: any[],
  studioType: StudioType,
  mappedSubTypes: string[],
  assignedRateIds: Set<string>,
): void {
  const subtypeToKey: Record<string, string> = {};
  serviceConfig[studioType].forEach((svc, index) => {
    const subTypeValue = subtypeDetailConfig[studioType][index]?.value;
    if (subTypeValue) subtypeToKey[subTypeValue] = svc.key;
  });

  const pendingKeys = serviceConfig[studioType]
    .map((s) => s.key)
    .filter((key) => {
      const subVal = Object.entries(subtypeToKey).find(([, k]) => k === key)?.[0];
      return (
        subVal &&
        mappedSubTypes.includes(subVal) &&
        initialServices[key] &&
        !initialServices[key]?.serviceRateId
      );
    });

  const pendingOrphans = serviceRates
    .filter((sr) => !assignedRateIds.has(sr.id) && !resolveServiceRateCode(sr))
    .filter((sr) => !isEmptyServiceRateShell(sr))
    .sort(
      (a, b) =>
        parseFloat(String(a.full_movie_price || "0")) -
        parseFloat(String(b.full_movie_price || "0")),
    );

  pendingOrphans.forEach((sr, idx) => {
    const inferred = inferOrphanServiceFormKey(sr, studioType, mappedSubTypes);
    const key = inferred || pendingKeys[idx];
    if (!key || initialServices[key]?.serviceRateId) return;

    const deliverablesVal = sr.service_deliverable || sr.deliverables || [];
    const deliverables = deliverablesVal.map((d: any) => ({
      id: d.id || crypto.randomUUID(),
      heading: d.name || d.heading || "",
      description: d.description || "",
      price: String(d.price || ""),
      isEditing: false,
    }));

    initialServices[key] = {
      ...initialServices[key],
      enabled: true,
      serviceRateId: sr.id,
      fullPackageMaxDuration: String(sr.full_movie_hour || ""),
      fullPackagePrice: String(sr.full_movie_price || ""),
      deliverables,
    };
    assignedRateIds.add(sr.id);
  });
}

export function dedupeLayoutsByName<T extends { name?: string }>(layouts: T[]): T[] {
  const seen = new Set<string>();
  return layouts.filter((layout) => {
    const name = layout.name || "";
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}

export const buildFormData = (data: any, serviceFields: any, isEdit = false): FormData => {
  const formData = new FormData();

  // 🟢 Basic Details
  formData.append("rental_item[category]", data.studioType);
  formData.append("rental_item[services]", JSON.stringify(data.subType));
  formData.append("rental_item[name]", data.name);
  formData.append("rental_item[description]", data.about);
  formData.append("rental_item[city]", data.location);
  formData.append("rental_item[state]", data.studioState);
  data.gst !== null && formData.append("rental_item[campaign_tax]", data.gst);
  formData.append("response_time", data.responseTime);
  formData.append("established_year", data.establishedYear);

  // 🟡 Arrays
  formData.append("tags", JSON.stringify(data.selectedIntegrations));
  formData.append("amenities", JSON.stringify(data.features));

  // 🔵 Layouts (equipmentSections → layouts[])
  data.equipmentSections.forEach((section: any, i: number) => {
    const fieldData = section.fields.reduce(
      (acc: Record<string, string>, f: any) => {
        acc[f.label] = f.value;
        return acc;
      },
      {},
    );

    if (isEdit && isBackendUuid(section.id)) {
      formData.append(`layouts[${i}][id]`, section.id);
    }

    formData.append(`layouts[${i}][name]`, section.title);
    formData.append(`layouts[${i}][description]`, section.description || "");
    formData.append(`layouts[${i}][field_data]`, JSON.stringify(fieldData));
    formData.append(`layouts[${i}][is_active]`, "true");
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
    const requiredService = findServiceFieldForKey(serviceFields, key);
    const rateType = (type: string) =>
      requiredService?.rate_type?.filter(
        (rate: any) => rate?.unit === type,
      )?.[0]?.id;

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
        const variantCode = MIX_FORMAT_ID_TO_VARIANT_CODE[format.id];
        const variantMeta = requiredService?.variant?.find(
          (item: any) => item.code === variantCode,
        );
        if (!variantMeta) return;

        formData.append(
          `pricing[${pricingIndex}][variant][${variantIndex}][variant]`,
          variantMeta.id,
        );

        if (isEdit && isBackendUuid(format.variantId)) {
          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][id]`,
            format.variantId,
          );
        }

        const rateTypeId = (unit: string) =>
          requiredService?.rate_type?.find((rate: any) => rate.unit === unit)
            ?.id;

        const rateTypes: Array<{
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

          if (isEdit && isBackendUuid(rate.id)) {
            formData.append(`${pricingPath}[id]`, rate.id);
          }

          formData.append(`${pricingPath}[rate_type]`, rate.rate_type);
          formData.append(`${pricingPath}[price]`, rate.price);

          if (rate.unit === "reel") {
            format.volumeDiscountTiers?.forEach((discount: any, j: number) => {
              if (isEdit && isBackendUuid(discount.id)) {
                formData.append(
                  `${pricingPath}[discounts][${j}][id]`,
                  discount.id,
                );
              }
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

        if (format.fullPackagePrice) {
          const movieRateType = findMoviePackageRateType(requiredService);
          if (movieRateType?.id) {
            const pricingPath = `pricing[${pricingIndex}][variant][${variantIndex}][pricing][${variantPricingIndex}]`;

            if (isEdit && isBackendUuid(format.fullMoviePricingId)) {
              formData.append(`${pricingPath}[id]`, format.fullMoviePricingId);
            }

            formData.append(`${pricingPath}[rate_type]`, movieRateType.id);
            formData.append(`${pricingPath}[price]`, format.fullPackagePrice);
            if (format.fullPackageMaxDuration) {
              formData.append(
                `${pricingPath}[duration]`,
                format.fullPackageMaxDuration,
              );
            }
            variantPricingIndex++;
          }

          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][full_movie_hour]`,
            format.fullPackageMaxDuration || "120",
          );
          formData.append(
            `pricing[${pricingIndex}][variant][${variantIndex}][full_movie_price]`,
            format.fullPackagePrice,
          );
        }

        format.deliverables?.forEach((deliverable: any, j: number) => {
          if (isEdit && isBackendUuid(deliverable.id)) {
            formData.append(
              `pricing[${pricingIndex}][variant][${variantIndex}][deliverables][${j}][id]`,
              deliverable.id,
            );
          }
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

      pricingIndex++;
      return;
    }

    // Full package
    let fullPackagePriceVal = service.fullPackagePrice;

    // For Full Suite bundles, dynamically sum up component prices to send to backend if not set
    if ((key === "full_suite" || key === "full_suite_video" || key === "fullPipeline") && !fullPackagePriceVal && service.fullSuiteConfig) {
      let total = 0;
      const config = service.fullSuiteConfig;
      
      // Audio Suite Components
      if (config.dubbing?.enabled && config.dubbing.price) {
        total += parseFloat(String(config.dubbing.price).replace(/,/g, "")) || 0;
      }
      if (config.songRecording?.enabled && config.songRecording.price) {
        total += parseFloat(String(config.songRecording.price).replace(/,/g, "")) || 0;
      }
      if (config.soundDesign?.enabled && config.soundDesign.price) {
        total += parseFloat(String(config.soundDesign.price).replace(/,/g, "")) || 0;
      }
      if (config.mixMaster?.enabled && config.mixMaster.formats) {
        config.mixMaster.formats.forEach((fmt: any) => {
          if (fmt.enabled && fmt.price) {
            total += parseFloat(String(fmt.price).replace(/,/g, "")) || 0;
          }
        });
      }

      // Video Suite Components
      if (config.offlineEditing?.enabled && config.offlineEditing.price) {
        total += parseFloat(String(config.offlineEditing.price).replace(/,/g, "")) || 0;
      }
      if (config.diColorGrading?.enabled && config.diColorGrading.price) {
        total += parseFloat(String(config.diColorGrading.price).replace(/,/g, "")) || 0;
      }

      if (total > 0) {
        fullPackagePriceVal = String(total);
      }
    }

    if (fullPackagePriceVal) {
      formData.append(
        `pricing[${pricingIndex}][full_movie_hour]`,
        service.fullPackageMaxDuration || "120",
      );
      formData.append(
        `pricing[${pricingIndex}][full_movie_price]`,
        fullPackagePriceVal,
      );
    }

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
        if (isEdit && isBackendUuid(rate.id)) {
          formData.append(
            `pricing[${pricingIndex}][rate_types][${rateTypeIndex}][id]`,
            rate.id,
          );
        }
        formData.append(
          `pricing[${pricingIndex}][rate_types][${rateTypeIndex}][rate_type]`,
          rate.rate_type,
        );
        formData.append(
          `pricing[${pricingIndex}][rate_types][${rateTypeIndex}][price]`,
          rate.price,
        );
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
        if (isEdit && isBackendUuid(d.id)) {
          formData.append(
            `pricing[${pricingIndex}][rate_types][${discountRateTypeIndex}][discounts][${j}][id]`,
            d.id,
          );
        }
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

    // Deliverables
    service.deliverables?.forEach((d: any, j: number) => {
      if (isEdit && isBackendUuid(d.id)) {
        formData.append(
          `pricing[${pricingIndex}][deliverables][${j}][id]`,
          d.id,
        );
      }
      formData.append(
        `pricing[${pricingIndex}][deliverables][${j}][name]`,
        d.heading,
      );
      formData.append(
        `pricing[${pricingIndex}][deliverables][${j}][description]`,
        d.description,
      );
      formData.append(
        `pricing[${pricingIndex}][deliverables][${j}][price]`,
        d.price,
      );
    });

    pricingIndex++;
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
