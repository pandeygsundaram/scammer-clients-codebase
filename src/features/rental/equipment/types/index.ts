export interface EquipmentCategory {
  id: string;
  name: string;
  code: string;
  description: string | null;
  children?: EquipmentCategory[];
}

export type EquipmentCondition = "Excellent" | "Good" | "Fair";

export interface FreeInclusion {
  name: string;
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
  policies: string[];

  // Condition & Usage History
  handlerOwner?: string;
  sensorChange?: string;
  purchaseMonthYear?: string;
  totalRunningHours?: string;
  lastServiceDate?: string;
  serviceHistoryNotes?: string;

  // Pricing & Charges
  dailyRateShift?: string;
  moviePackageRate?: string;
  moviePackageDays?: string;
  operatorChargesIncluded?: boolean;
  operatorCount?: string;
  noOfOperators?: string;
  ratePerOperator?: string;
  totalOperatorAmount?: string;
  volumeDiscounts?: { id: string; days: string; discount: string }[];
  images?: { id: string; name: string; url: string; file?: File }[];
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
};
