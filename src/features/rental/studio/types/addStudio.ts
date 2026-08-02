import {
  Aperture,
  Box,
  Cpu,
  Headphones,
  LucideIcon,
  Mic2,
  MonitorPlay,
  Palette,
  Scissors,
  Sliders,
  Volume2,
  Wand2,
} from "lucide-react";

export type StudioType = "Audio" | "Video" | "VFX";

export interface ServicePricing {
  enabled: boolean;
  rateType?: "standard" | "minute_reel" | "mix_master"; // New field to distinguish pricing models
  /** Backend rental-service-fields row id for this service */
  serviceId?: string;
  /** Existing service_rates row id — required for PATCH updates */
  serviceRateId?: string;
  hourlyRateId?: string;
  dayShiftRateId?: string;
  perMinuteRateId?: string;
  perReelRateId?: string;
  hourlyRate: string;
  dayShiftRate: string;
  dayShiftDuration: string;
  perMinuteRate?: string; // For Sound Design
  perReelRate?: string; // For Sound Design
  volumeDiscountTiers: { id: string; days: string; percentOff: string }[];
  fullPackageMaxDuration: string;
  fullPackageMaxDays?: string;
  fullPackagePrice: string;
  fullPackageDiscount?: string;
  mixFormats?: MixFormatPricing[]; // For Mix & Mastering (5.1, 7.1, Atmos)
  fullSuiteConfig?: FullSuiteConfig; // Legacy — prefer suiteSections from API
  /** API-driven full suite / fields_config sections */
  suiteSections?: DynamicSuiteSection[];
  deliverables: DeliverableItem[];
}

export interface DynamicFieldConfig {
  name: string;
  type: string;
  unit: string;
  label: string;
}

export interface DynamicNestedVariant {
  id: string;
  code: string;
  name: string;
  enabled: boolean;
  isCustom?: boolean;
  /** Existing nested variant row id — include on PATCH when editing */
  variantRowId?: string;
  fields: Record<string, string>;
  fieldConfigs: DynamicFieldConfig[];
  allocatedValue: string;
}

export interface DynamicSuiteSection {
  rateTypeId: string;
  code: string;
  name: string;
  description?: string | null;
  enabled: boolean;
  /** Existing rate_types row id — include on PATCH when editing */
  rateRowId?: string;
  fields: Record<string, string>;
  fieldConfigs: DynamicFieldConfig[];
  allocatedValue: string;
  nestedVariants?: DynamicNestedVariant[];
}

export interface MixFormatPricing {
  id: string;
  /** API variant code — used for preview billing modes and save payload */
  code?: string;
  label: string;
  enabled: boolean;
  /** Existing variant row id — required for PATCH updates */
  variantId?: string;
  hourlyRateId?: string;
  dayShiftRateId?: string;
  perMinuteRateId?: string;
  perReelRateId?: string;
  /** Existing full-movie pricing row id under variant.pricing[] */
  fullMoviePricingId?: string;
  hourlyRate: string;
  dayShiftRate: string;
  dayShiftDuration: string;
  perMinuteRate: string;
  perReelRate: string;
  fullPackagePrice: string;
  fullPackageMaxDuration: string;
  fullPackageMaxDays?: string;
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

export interface LayoutItem {
  id: string;
  name: string;
  dimensions: string;
  specs: string;
  isEditing: boolean;
}

export interface WorkstationItem {
  id: string;
  name: string;
  specs: string;
  isEditing: boolean;
}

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

export const subtypeDetailConfig: Record<
  StudioType,
  { value: string; label: string; description: string; icon: typeof Mic2 }[]
> = {
  Audio: [
    {
      value: "Voice & Dialogue",
      label: "Voice & Dialogue",
      description: "Dubbing, ADR, VO",
      icon: Mic2,
    },
    {
      value: "Sound Design",
      label: "Sound Design",
      description: "Foley, SFX, Synthesis",
      icon: Volume2,
    },
    {
      value: "Mix & Mastering",
      label: "Mix & Mastering",
      description: "5.1, 7.1, Atmos",
      icon: Sliders,
    },
    {
      value: "Full Suite",
      label: "Full Suite",
      description: "End-to-end Audio Post",
      icon: Headphones,
    },
  ],
  Video: [
    {
      value: "Editing",
      label: "Editing",
      description: "Offline, Online, Assembly",
      icon: Scissors,
    },
    {
      value: "DI Colourist",
      label: "DI & Colourist",
      description: "Color Grading, HDR",
      icon: Palette,
    },
    {
      value: "Full Suite Studio",
      label: "Full Suite Studio",
      description: "End-to-end Video Post",
      icon: MonitorPlay,
    },
  ],
  VFX: [],
};

export interface Studio {
  id: string;
  name: string;
  type: StudioType;
  status: StudioStatus;
  location: string;
  capacity: number;
  ratePerHour: string;
  rating: number;
  description: string;
  image: string;
  amenities: string[];
  // Agency-specific fields
  utilization: number; // percentage 0-100
  monthlyRevenue: string;
  totalBookings: number;
  nextBooking: string | null; // date string or null
  lastMaintenance: string; // date string
  gst?: any;
}

export type StudioStatus = "Available" | "Booked" | "Maintenance";

export interface GalleryPhoto {
  id: string;
  url: string;
  name: string;
  file: File;
}

export interface PolicyItem {
  id: string;
  heading: string;
  details: string;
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

export interface DeliverableItem {
  id: string;
  heading: string;
  description: string;
  price: string;
  isEditing: boolean;
}

export type CategoryKey = "Audio" | "Video";

export interface FormTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface StudioForm {
  name: string;
  location: string;
  studioState: string;
  responseTime: string;
  establishedYear: string;
  mapLink: string;
  about: string;
  gst: string | null;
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

export interface DeliverableItem {
  id: string;
  heading: string;
  description: string;
  price: string;
  isEditing: boolean;
}

export interface EquipmentContainer {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Mic2;
  specs: EquipmentSpec[];
}

export interface EquipmentSpec {
  label: string;
  defaultValue: string;
}

export type BookingStatus =
  | "Confirmed"
  | "Pending"
  | "Completed"
  | "Cancelled"
  | "In Progress";

export type PaymentStatus = "Paid" | "Pending" | "Partial" | "Refunded";

export interface Booking {
  id: string;
  studioId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany: string;
  projectName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  amount: string;
  amountNum: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes: string;
  createdAt: string;
  engineer?: string;
}

export interface StudioInfo {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  image: string;
  ratePerHour: string;
}
