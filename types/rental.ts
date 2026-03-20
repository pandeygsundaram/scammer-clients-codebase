export interface DynSection {
  id: string;
  title: string;
  subtitle: string;
  fields: DynField[];
  isCollapsed: boolean;
}

export interface DynField {
  id: string;
  label: string;
  value: string;
}

export interface ServicePricing {
  enabled: boolean;
  rateType?: "standard" | "minute_reel" | "mix_master"; // New field to distinguish pricing models
  hourlyRate: string;
  dayShiftRate: string;
  dayShiftDuration: string;
  perMinuteRate?: string; // For Sound Design
  perReelRate?: string; // For Sound Design
  volumeDiscountTiers: { id: string; days: string; percentOff: string }[];
  fullPackageMaxDuration: string;
  fullPackagePrice: string;
  fullPackageDiscount?: string;
  mixFormats?: MixFormatPricing[]; // For Mix & Mastering (5.1, 7.1, Atmos)
  fullSuiteConfig?: FullSuiteConfig; // For Full Suite Bundle
  deliverables: DeliverableItem[];
}

export interface MixFormatPricing {
  id: string;
  label: string;
  enabled: boolean;
  hourlyRate: string;
  dayShiftRate: string;
  dayShiftDuration: string;
  perMinuteRate: string;
  perReelRate: string;
  fullPackagePrice: string;
  fullPackageMaxDuration: string;
  fullPackageDiscount?: string;
  volumeDiscountTiers: {
    id: string;
    quantity: string;
    unit: "days" | "reels";
    percentOff: string;
  }[];
  deliverables?: DeliverableItem[];
  isCustom?: boolean;
}

export interface DeliverableItem {
  id: string;
  heading: string;
  description: string;
  price: string;
  isEditing: boolean;
}

export interface FullSuiteConfig {
  // Audio
  dubbing?: {
    enabled: boolean;
    includedHours: string;
    includedDays: string;
    price: string;
  };
  songRecording?: { enabled: boolean; songCount: string; price: string };
  soundDesign?: { enabled: boolean; maxMinutes: string; price: string };
  mixMaster?: {
    enabled: boolean;
    formats: {
      id: string;
      label: string;
      enabled: boolean;
      maxMinutes: string;
      price: string;
      isCustom?: boolean;
    }[];
  };
  // Video
  offlineEditing?: { enabled: boolean; totalHours: string; price: string };
  diColorGrading?: { enabled: boolean; totalMinutes: string; price: string };
}

export type StudioType = "Audio" | "Video" | "VFX & CG";
