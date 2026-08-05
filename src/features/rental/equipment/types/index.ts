export interface EquipmentCategory {
  id: string;
  name: string;
  code: string;
  description: string | null;
  children?: EquipmentCategory[];
}

export type EquipmentCondition = string;

export interface FreeInclusion {
  id?: string;
  name: string;
  description?: string;
  image?: File | null;
  imageUrl?: string;
}

export interface EquipmentForm {
  // General Info
  name: string;
  brand: string;
  model: string;
  serialNo: string;
  
  // Category Selection
  categoryId: string; // Parent category ID (e.g. Camera)
  subcategoryId: string; // Subcategory ID (e.g. Cinema Camera)
  subSubcategoryId?: string; // Optional sub-subcategory ID
  
  // Condition & Pricing
  condition: EquipmentCondition;
  ratePerDay: string;
  weeklyRate: string;
  purchasePrice: string;
  
  // Specs (Video & Sensor)
  sensorSize: string;
  videoFormat: string;
  maxResolution: string;
  maxFrameRate: string;
  autofocus: string;
  stabilization: string;
  colorProfile: string;
  lensMount: string;
 
  // Dynamic values from backend API
  specifications?: Record<string, string>; // Dynamic specifications mapping (code -> value)
  featureIds?: string[]; // Selected feature options IDs list
  kitIds?: string[]; // Selected kit item options IDs list
  
  // Custom specs and kit
  kitList: string[];
  freeInclusions: FreeInclusion[];
  policies: any[];
  gstSlab?: string | null;

  // Condition & Usage History
  handlerOwner?: string;
  sensorChange?: string;
  purchaseMonthYear?: string;
  totalRunningHours?: string;
  lastServiceDate?: string;
  serviceHistoryNotes?: string;
  dgcaRegistrationNo?: string;
  uinNo?: string;
  insuranceProviderPolicy?: string;

  // Pricing & Charges
  dailyRateShift?: string;
  moviePackageRate?: string;
  moviePackageDays?: string;
  operatorChargesIncluded?: boolean;
  operatorCount?: string;
  ratePerOperator?: string;
  totalOperatorAmount?: string;
  volumeDiscounts?: { id: string; days: string; discount: string }[];
  images?: { id: string; name: string; url: string; file?: File }[];

  // Generator pricing rates
  ratePerDay_with_diesel?: string;
  dailyRateShift_with_diesel?: string;
  moviePackageRate_with_diesel?: string;
  moviePackageDays_with_diesel?: string;

  ratePerDay_with_out_diesel?: string;
  dailyRateShift_with_out_diesel?: string;
  moviePackageRate_with_out_diesel?: string;
  moviePackageDays_with_out_diesel?: string;

  runningChargesHr?: string;
  runningChargesLitres?: string;
  extraOilCharges?: string;
  travelCharges?: string;
  journeyBata?: string;
}

export type EquipmentPhoto = {
  id: string;
  name: string;
  url: string;
  file?: File;
};

export type EquipmentSavePayload = {
  form: EquipmentForm;
  fieldsData: Record<string, unknown> | null | undefined;
  serviceFieldsData: Record<string, unknown> | null | undefined;
  photos: EquipmentPhoto[];
  customGroupItems: Record<string, string[]>;
  customBrandMode?: boolean;
  customModelMode?: boolean;
  customSpecs?: Record<string, boolean>;
  editingEquipment?: any;
  categories?: any[];
};

/* ── Equipment Listing API Types ────────────────────────────── */

export interface EquipmentImage {
  id: string;
  image: string;
}

export interface EquipmentMainCategory {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

export interface EquipmentSubCategory {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

export interface EquipmentRentalItem {
  id: string;
  code?: string;
  name: string;
  main_category: EquipmentMainCategory;
  category: EquipmentSubCategory;
  description: string | null;
  images: EquipmentImage[];
}

export interface EquipmentDetail {
  id: string;
  rental_item: EquipmentRentalItem;
  name: string;
  brand: string | null;
  model: string | null;
  owner: string;
  serial_number: string | null;
  focal_length: string | null;
  focal_rotation: string | null;
  images: EquipmentImage[];
  chassis_number: string | null;
  total_km_run: string | null;
  per_day_rate?: number | string | null;
  equipment_pricing?: any[];
  compliance?: {
    registration_number: string | null;
    uin: string | null;
    insurance_provider: string | null;
  } | null;
}

export interface EquipmentListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links: {
      next: string;
      previous: string;
    };
    page: {
      previous: number | null;
      next: number | null;
    };
    count: number;
    total_count: number;
    results: EquipmentDetail[];
  };
}
