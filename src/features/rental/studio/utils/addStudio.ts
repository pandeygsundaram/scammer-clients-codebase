import { useGetServicesField, useRentalCategories } from "../api/queries";
import {
  baseService,
  equipmentByServiceConfig,
  genId,
  serviceConfig,
} from "../config/addStudio";
import { DynSection, ServicePricing, StudioType } from "../types/addStudio";

export const buildServiceConfig = (type: StudioType) => {
  const init: Record<string, ServicePricing> = {};
  serviceConfig[type].forEach((s) => {
    const isMixMaster = type === "Audio" && s.key === "mixMastering";
    const isMinuteReel =
      (type === "Audio" && s.key === "soundDesign") ||
      (type === "Video" && s.key === "diColourist");
    const isFullSuite =
      (type === "Audio" && s.key === "fullSuite") ||
      s.key === "fullSuiteStudio" ||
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

export const buildInitialServices = () => {
  const init: Record<string, ServicePricing> = {};

  serviceConfig.Audio.forEach((s) => {
    const isMixMaster = s.key === "mixMastering";
    const isSoundDesign = s.key === "soundDesign";
    const isFullSuite = s.key === "fullSuite";

    init[s.key] = {
      ...baseService,
      rateType: isMixMaster
        ? "mix_master"
        : isSoundDesign
          ? "minute_reel"
          : "standard",
      mixFormats: isMixMaster ? getMixFormats() : [],
      fullSuiteConfig: isFullSuite ? getFullSuiteConfig() : undefined,
    };
  });

  return init;
};

export const buildFormData = (data: any, serviceFields: any): FormData => {
  const formData = new FormData();

  // 🟢 Basic Details
  formData.append("rental_item[category]", data.studioType);
  formData.append("rental_item[services]", JSON.stringify(data.subType));
  formData.append("rental_item[name]", data.name);
  formData.append("rental_item[description]", data.about);
  formData.append("rental_item[city]", data.location);
  formData.append("response_time", data.responseTime);
  formData.append("established_year", data.establishedYear);

  // 🟡 Arrays
  formData.append("tags", JSON.stringify(data.subType));
  formData.append("amenities", JSON.stringify(data.features));

  // 🔵 Layouts (equipmentSections → layouts[])
  data.equipmentSections.forEach((section: any, i: number) => {
    const layout = {
      title: section.title,
      fields: section.fields.map((f: any) => ({
        key: f.label,
        value: f.value,
      })),
    };

    formData.append(`layouts[${i}]`, JSON.stringify(layout));
  });

  data?.photos?.forEach((photo: any, index: number) => {
    formData.append(`images[${index}]`, photo?.file);
  });

  // 🔴 Pricing (services)
  let pricingIndex = 0;

  Object.entries(data.services).forEach(([key, service]: any) => {
    if (!service.enabled) return;
    const requiredService = serviceFields?.data?.results?.filter(
      (item: any) => item?.code === key,
    )?.[0];
    const rateType = (type: string) =>
      requiredService?.rate_type?.filter(
        (rate: any) => rate?.unit === "hour",
      )?.[0]?.id;
    console.log(data?.services, serviceFields, requiredService, "s");

    formData.append(`pricing[${pricingIndex}][service]`, requiredService?.id);

    // Full package
    if (service.fullPackagePrice) {
      formData.append(
        `pricing[${pricingIndex}][full_movie_hour]`,
        service.fullPackageMaxDuration,
      );
      formData.append(
        `pricing[${pricingIndex}][full_movie_price]`,
        service.fullPackagePrice,
      );
    }

    // Rate Types
    const rateTypes = [];

    if (service.hourlyRate) {
      rateTypes.push({
        rate_type: rateType("hour"),
        price: service.hourlyRate,
      });
    }

    if (service.dayShiftRate) {
      rateTypes.push({
        rate_type: rateType("day"),
        price: service.dayShiftRate,
      });
    }

    if (service.perMinuteRate) {
      rateTypes.push({
        rate_type: rateType("minute"),
        price: service.perMinuteRate,
      });
    }

    if (service.perReelRate) {
      rateTypes.push({
        rate_type: rateType("reel"),
        price: service.perReelRate,
      });
    }

    rateTypes.forEach((rate: any, j: number) => {
      formData.append(
        `pricing[${pricingIndex}][rate_types][${j}][rate_type]`,
        rate.rate_type,
      );
      formData.append(
        `pricing[${pricingIndex}][rate_types][${j}][price]`,
        rate.price,
      );
    });

    // Discounts
    service.volumeDiscountTiers?.forEach((d: any, j: number) => {
      formData.append(
        `pricing[${pricingIndex}][rate_types][0][discounts][${j}][discount_percent]`,
        d.percentOff,
      );
      formData.append(
        `pricing[${pricingIndex}][rate_types][0][discounts][${j}][value]`,
        d.days,
      );
    });

    // Deliverables
    service.deliverables?.forEach((d: any, j: number) => {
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
