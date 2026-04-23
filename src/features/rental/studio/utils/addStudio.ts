import { baseService, serviceConfig } from "../config/addStudio";
import { ServicePricing, StudioType } from "../types/addStudio";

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
