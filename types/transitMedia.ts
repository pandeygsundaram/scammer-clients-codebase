// types/transitMedia.ts - COMPLETE VERSION

// ============================================
// TRANSIT MODE TYPES (Vehicle Types)
// ============================================

export interface TransitMode {
  id: string;
  code: string;
  name: string;
  image: string | null;
}

export interface TransitModesResponse {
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
    results: TransitMode[];
  };
}

// ============================================
// LOCATION TYPES
// ============================================

export interface City {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
}

export interface CitiesResponse {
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
    results: City[];
  };
}

export interface StatesResponse {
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
    results: State[];
  };
}

// ============================================
// TRANSIT MANAGEMENT TYPES (Vehicle)
// ============================================

export interface TransitManagement {
  id: string;
  name: string;
  transit_mode: TransitMode;
  area: string;
  city: City;
  state: State;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTransitManagementPayload {
  transit_mode: string; // UUID
  name: string;
  area: string;
  city: string; // UUID
  state: string; // UUID
  agency?: string; // Optional agency UUID (if required by backend)
}

export interface TransitManagementResponse {
  message: string;
  data: TransitManagement;
}

export interface TransitManagementListResponse {
  status: boolean;
  data: {
    results: TransitManagement[];
    count: number;
    next: string | null;
    previous: string | null;
  };
}

// ============================================
// AD FORMAT TYPES
// ============================================

export interface TransitAdFormat {
  id: string;
  transit_management: string;
  name: string;
  description: string;
  display_area: string;
  total_area: number;
  lighting: string;
  dimensions?: {
    hood?: { width: number; height: number };
    back?: { width: number; height: number };
    side?: { width: number; height: number };
  };
  daily_rate: number;
  installation_charge?: number;
  maintenance_charge?: number;
  gst_percent?: number;
  min_vehicles: number;
  min_days: number;
  bulk_discounts?: Array<{
    min_qty: number;
    max_qty: number | null;
    discount: number;
  }>;
  duration_discounts?: Array<{
    min_days: number;
    max_days: number | null;
    discount: number;
  }>;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateAdFormatPayload {
  name: string;
  description: string;
  display_area: string;
  total_area: number;
  lighting: string;
  dimensions?: {
    hood?: { width: number; height: number };
    back?: { width: number; height: number };
    side?: { width: number; height: number };
  };
  daily_rate: number;
  installation_charge?: number;
  maintenance_charge?: number;
  gst_percent?: number;
  min_vehicles: number;
  min_days: number;
  bulk_discounts?: Array<{
    min_qty: number;
    max_qty: number | null;
    discount: number;
  }>;
  duration_discounts?: Array<{
    min_days: number;
    max_days: number | null;
    discount: number;
  }>;
  is_active: boolean;
}

export interface AdFormatResponse {
  message: string;
  data: TransitAdFormat;
}

export interface AdFormatsListResponse {
  status: boolean;
  data: TransitAdFormat[];
}

// ============================================
// ROUTE TYPES
// ============================================

export interface TransitRoute {
  id: string;
  transit_management: string;
  name: string;
  type: 'point-to-point' | 'radius-area' | 'city-circuit' | 'entire-network';
  distance: string;
  stops: number;
  locations: string[];
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateRoutePayload {
  name: string;
  type: 'point-to-point' | 'radius-area' | 'city-circuit' | 'entire-network';
  distance: string;
  stops: number;
  locations: string[];
  is_active: boolean;
}

export interface RouteResponse {
  message: string;
  data: TransitRoute;
}

export interface RoutesListResponse {
  status: boolean;
  data: TransitRoute[];
}

// ============================================
// OPERATING SCHEDULE TYPES
// ============================================

export interface OperatingSchedule {
  id: string;
  transit_management: string;
  start_time: string; // HH:MM format
  end_time: string; // HH:MM format
  daily_trips: number;
  operating_days: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSchedulePayload {
  start_time: string; // HH:MM format
  end_time: string; // HH:MM format
  daily_trips: number;
  operating_days: string;
  is_active: boolean;
}

export interface ScheduleResponse {
  message: string;
  data: OperatingSchedule;
}

// ============================================
// PREVIEW TYPES
// ============================================

export interface TransitPreview {
  vehicle: TransitManagement;
  ad_formats: TransitAdFormat[];
  routes: TransitRoute[];
  schedule: OperatingSchedule | null;
  summary: {
    total_formats: number;
    total_routes: number;
    is_published: boolean;
    estimated_reach: string;
  };
}

export interface PreviewResponse {
  status: boolean;
  data: TransitPreview;
}

// ============================================
// UTILITY TYPES
// ============================================

export type RouteType = 'point-to-point' | 'radius-area' | 'city-circuit' | 'entire-network';

export type LightingType = 'illuminated' | 'non-illuminated' | 'backlit';

// ============================================
// FORM DATA TYPES (Frontend Only)
// ============================================

/**
 * Frontend form state for multi-step vehicle creation
 */
export interface VehicleFormData {
  // Step 1: Vehicle Details
  vehicleType: string; // Transit mode ID
  listingName: string;
  operationalLocation: {
    area: string;
    city: string; // City ID
    state: string; // State ID
  };
  
  // Step 2: Ad Formats
  adFormats: CreateAdFormatPayload[];
  
  // Step 3: Routes & Schedule
  routes: CreateRoutePayload[];
  operatingSchedule: CreateSchedulePayload;
  
  // Step 4: Review & Publish
  confirmed: boolean;
  
  // Backend IDs (populated during form submission)
  managementId?: string; // Created in Step 1
}

/**
 * Vehicle inventory display type (transformed from TransitManagement)
 */
export interface VehicleInventoryItem {
  id: string;
  name: string;
  type: string;
  location: string;
  city: string;
  state: string;
  mediaRate: string;
  formats: string[];
  image: string;
  isActive: boolean;
  createdAt: string;
}

// ============================================
// API ERROR TYPES
// ============================================

export interface TransitMediaError {
  status: false;
  message: string;
  errors?: Record<string, string[]>;
}

// ============================================
// BULK DISCOUNT TYPES
// ============================================

export interface BulkDiscountTier {
  id?: string; // Frontend only for React keys
  min_qty: number;
  max_qty: number | null;
  discount: number; // Percentage
}

export interface DurationDiscountTier {
  id?: string; // Frontend only for React keys
  min_days: number;
  max_days: number | null;
  discount: number; // Percentage
}

// ============================================
// VEHICLE DETAIL TYPES (Frontend Display)
// ============================================

export interface VehicleDetailData {
  vehicle: TransitManagement;
  adFormats: TransitAdFormat[];
  routes: TransitRoute[];
  schedule: OperatingSchedule | null;
  stats: {
    totalFormats: number;
    totalRoutes: number;
    averageDailyRate: number;
    isPublished: boolean;
  };
}

// ============================================
// FILTER & SEARCH TYPES
// ============================================

export interface VehicleFilters {
  search?: string;
  transitMode?: string;
  city?: string;
  state?: string;
  isPublished?: boolean;
}

export interface VehicleSortOptions {
  field: 'name' | 'created_at' | 'updated_at';
  order: 'asc' | 'desc';
}

// ============================================
// PAGINATION TYPES
// ============================================

export interface PaginationParams {
  page?: number;
  page_size?: number;
}

export interface PaginatedVehicleResponse {
  status: boolean;
  data: {
    results: TransitManagement[];
    count: number;
    total_count: number;
    next: string | null;
    previous: string | null;
    links: {
      next: string;
      previous: string;
    };
    page: {
      next: number | null;
      previous: number | null;
    };
  };
}

// ============================================
// VALIDATION TYPES
// ============================================

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// ============================================
// STATISTICS TYPES
// ============================================

export interface VehicleStatistics {
  total_vehicles: number;
  published_vehicles: number;
  draft_vehicles: number;
  total_formats: number;
  total_routes: number;
  vehicles_by_type: Record<string, number>;
  vehicles_by_city: Record<string, number>;
}

// ============================================
// EXPORT TYPES
// ============================================

export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf';
  fields: string[];
  filters?: VehicleFilters;
}

// ============================================
// TYPE GUARDS
// ============================================

export function isTransitManagement(obj: any): obj is TransitManagement {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    obj.transit_mode &&
    typeof obj.transit_mode === 'object'
  );
}

export function isTransitAdFormat(obj: any): obj is TransitAdFormat {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.daily_rate === 'number'
  );
}

export function isTransitRoute(obj: any): obj is TransitRoute {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    Array.isArray(obj.locations)
  );
}

// ============================================
// CONSTANTS
// ============================================

export const ROUTE_TYPES: Array<{ value: RouteType; label: string }> = [
  { value: 'point-to-point', label: 'Point to Point' },
  { value: 'radius-area', label: 'Radius Area' },
  { value: 'city-circuit', label: 'City Circuit' },
  { value: 'entire-network', label: 'Entire Network' },
];

export const LIGHTING_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'illuminated', label: 'Illuminated' },
  { value: 'non-illuminated', label: 'Non-Illuminated' },
  { value: 'backlit', label: 'Backlit' },
];

export const OPERATING_DAYS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'Daily (Mon-Sun)', label: 'Daily (Mon-Sun)' },
  { value: 'Weekdays (Mon-Fri)', label: 'Weekdays (Mon-Fri)' },
  { value: 'Weekends (Sat-Sun)', label: 'Weekends (Sat-Sun)' },
];

// ============================================
// DEFAULT VALUES
// ============================================

export const DEFAULT_SCHEDULE: CreateSchedulePayload = {
  start_time: '06:00',
  end_time: '23:00',
  daily_trips: 15,
  operating_days: 'Daily (Mon-Sun)',
  is_active: true,
};

export const DEFAULT_BULK_DISCOUNT_TIERS: BulkDiscountTier[] = [
  { id: '1', min_qty: 1, max_qty: 49, discount: 0 },
  { id: '2', min_qty: 50, max_qty: 99, discount: 10 },
  { id: '3', min_qty: 100, max_qty: 149, discount: 15 },
  { id: '4', min_qty: 150, max_qty: 199, discount: 20 },
  { id: '5', min_qty: 200, max_qty: 499, discount: 25 },
  { id: '6', min_qty: 500, max_qty: null, discount: 30 },
];

export const DEFAULT_DURATION_DISCOUNT_TIERS: DurationDiscountTier[] = [
  { id: '1', min_days: 15, max_days: 29, discount: 0 },
  { id: '2', min_days: 30, max_days: 59, discount: 0 },
  { id: '3', min_days: 60, max_days: 89, discount: 5 },
  { id: '4', min_days: 90, max_days: 179, discount: 8 },
  { id: '5', min_days: 180, max_days: null, discount: 12 },
];