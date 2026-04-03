// types/transitMedia.ts

// ============================================
// TRANSIT AGENCY PROFILE TYPES
// ============================================

export interface City {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
}

export interface TransitAgencyProfile {
  id: string;
  name: string;
  tagline: string;
  description: string;
  image: string | null;
  campaign_tax: number;
  city: City[];
}

export interface TransitAgencyProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: TransitAgencyProfile;
}

export interface UpdateTransitProfilePayload {
  name?: string;
  tagline?: string;
  description?: string;
  campaign_tax?: number;
  city?: string[]; // Array of city IDs
  image?: string;
}

export interface TransitAgencyDetailsData {
  agencyName: string;
  tagline: string;
  description: string;
  gstRate: number;
  cities: City[];
  logo: string;
}

// ============================================
// BACKEND-SPECIFIC AD FORMAT TYPES
// ============================================

export interface BackendDimensionData {
  hood_width?: string;
  hood_height?: string;
  back_size_width?: string;
  back_size_height?: string;
  side_size_width?: string;
  side_size_height?: string;
}

export interface BackendVehicleData {
  label: string;
  value: string;
}

export interface BackendDiscountTier {
  min_qty: number;
  max_qty: number;
  discount: string;
  type: 'vehicle' | 'days';
}

export interface BackendAdFormatPayload {
  name: string;
  description: string;
  material_specification?: string;
  cost_per_day: string;
  installation?: string;
  maintenance?: string;
  tax?: string;
  dimension: BackendDimensionData;
  vehicle_data: BackendVehicleData[];
  discount: {
    vehicle: BackendDiscountTier[];
    days: BackendDiscountTier[];
  };
}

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
  transit_mode: string;
  name: string;
  area: string;
  city: string;
  state: string;
  agency?: string;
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
// RAW API AD FORMAT SHAPE
// The backend returns these fields — different from the frontend CreateAdFormatPayload.
// cost_per_day is a string, discount is split into vehicle/days, dimension is an object.
// ============================================

export interface ApiAdFormat {
  id: string;
  vehicle_detail: string;
  name: string;
  description: string;
  material_specification: string;
  cost_per_day: string;           // string, not number
  installation: string | null;
  maintenance: string | null;
  tax: string;                    // GST %
  images: string[];
  dimension: Record<string, string | number> | null;
  vehicle_data: Array<{ id: number; label: string; value: string }>;
  discount: {
    vehicle: Array<{ id: string; min_qty: number; max_qty: number; discount: string; type: string }>;
    days:    Array<{ id: string; min_qty: number; max_qty: number; discount: string; type: string }>;
  };
}

// ============================================
// AD FORMAT TYPES (Frontend)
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
  // API returns the full array of formats for the vehicle on create
  data: ApiAdFormat | ApiAdFormat[];
}

export interface AdFormatsListResponse {
  status: boolean;
  // GET /fetch/ad-formats/ returns array directly
  data: ApiAdFormat[];
}

// ============================================
// RAW API ROUTE SHAPE
// Backend uses route_name / coverage_area / waypoint — different from frontend names.
// ============================================

export interface ApiRoute {
  id: string;
  type: string;
  route_name: string;       // backend field name
  coverage_area: string;    // backend field name
  waypoint: string[];       // backend field name
  is_active: boolean;
}

// ============================================
// ROUTE TYPES
// ============================================

export type RouteType = 'point_to_point' | 'radius_area' | 'city_circuit' | 'entire_network';

export interface TransitRoute {
  id: string;
  transit_management: string;
  name: string;
  type: RouteType;
  distance: string;
  stops: number;
  locations: string[];
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateRoutePayload {
  name: string;
  type: RouteType;
  distance: string;
  stops: number;
  locations: string[];
  is_active: boolean;
}

export interface RouteResponse {
  message: string;
  data: ApiRoute | ApiRoute[];
}

export interface RoutesListResponse {
  status: boolean;
  // GET /fetch/route-details/ returns array directly
  data: ApiRoute[];
}

// ============================================
// RAW API SCHEDULE SHAPE
// ============================================

export interface ApiSchedule {
  id: string;
  start_time: string;
  end_time: string;
  daily_trips: number;
  operating_days: string;
  is_active: boolean;
}

// ============================================
// OPERATING SCHEDULE TYPES
// ============================================

export interface OperatingSchedule {
  id: string;
  transit_management: string;
  start_time: string;
  end_time: string;
  daily_trips: number;
  operating_days: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSchedulePayload {
  start_time: string;
  end_time: string;
  daily_trips: number;
  operating_days: string;
  is_active: boolean;
}

export interface ScheduleResponse {
  message: string;
  // POST returns array
  data: ApiSchedule | ApiSchedule[] | OperatingSchedule;
}

export interface ScheduleListResponse {
  status: boolean;
  data: ApiSchedule[];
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

export type LightingType = 'illuminated' | 'non-illuminated' | 'backlit';

// ============================================
// FORM DATA TYPES (Frontend Only)
// ============================================

export interface VehicleFormData {
  vehicleType: string;
  listingName: string;
  operationalLocation: {
    area: string;
    city: string;
    state: string;
  };
  adFormats: CreateAdFormatPayload[];
  routes: CreateRoutePayload[];
  operatingSchedule: CreateSchedulePayload;
  confirmed: boolean;
  managementId?: string;
}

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
  id?: string;
  min_qty: number;
  max_qty: number | null;
  discount: number;
}

export interface DurationDiscountTier {
  id?: string;
  min_days: number;
  max_days: number | null;
  discount: number;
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

export function isTransitAgencyProfile(obj: any): obj is TransitAgencyProfile {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.campaign_tax === 'number' &&
    Array.isArray(obj.city)
  );
}

// ============================================
// CONSTANTS
// ============================================

export const ROUTE_TYPES: Array<{ value: RouteType; label: string }> = [
  { value: 'point_to_point', label: 'Point to Point' },
  { value: 'radius_area', label: 'Radius Area' },
  { value: 'city_circuit', label: 'City Circuit' },
  { value: 'entire_network', label: 'Entire Network' },
];

export const LIGHTING_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'illuminated', label: 'Illuminated' },
  { value: 'non-illuminated', label: 'Non-Illuminated' },
  { value: 'backlit', label: 'Backlit' },
];

export const OPERATING_DAYS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'daily', label: 'Daily (Mon-Sun)' },
  { value: 'weekdays', label: 'Weekdays (Mon-Fri)' },
  { value: 'weekends', label: 'Weekends (Sat-Sun)' },
];

// ============================================
// DEFAULT VALUES
// ============================================

export const DEFAULT_SCHEDULE: CreateSchedulePayload = {
  start_time: '06:00',
  end_time: '23:00',
  daily_trips: 15,
  operating_days: 'daily',
  is_active: true,
};

export const DEFAULT_BULK_DISCOUNT_TIERS: BulkDiscountTier[] = [
  { id: '1', min_qty: 1,   max_qty: 49,  discount: 0 },
  { id: '2', min_qty: 50,  max_qty: 99,  discount: 10 },
  { id: '3', min_qty: 100, max_qty: 149, discount: 15 },
  { id: '4', min_qty: 150, max_qty: 199, discount: 20 },
  { id: '5', min_qty: 200, max_qty: 499, discount: 25 },
  { id: '6', min_qty: 500, max_qty: null, discount: 30 },
];

export const DEFAULT_DURATION_DISCOUNT_TIERS: DurationDiscountTier[] = [
  { id: '1', min_days: 15,  max_days: 29,  discount: 0 },
  { id: '2', min_days: 30,  max_days: 59,  discount: 0 },
  { id: '3', min_days: 60,  max_days: 89,  discount: 5 },
  { id: '4', min_days: 90,  max_days: 179, discount: 8 },
  { id: '5', min_days: 180, max_days: null, discount: 12 },
];

export const DEFAULT_TRANSIT_AGENCY_DATA: TransitAgencyDetailsData = {
  agencyName: '',
  tagline: '',
  description: '',
  gstRate: 18,
  cities: [],
  logo: '',
};

// ============================================
// HELPER FUNCTIONS
// ============================================

export function convertProfileToDetailsData(profile: TransitAgencyProfile): TransitAgencyDetailsData {
  return {
    agencyName: profile.name,
    tagline: profile.tagline,
    description: profile.description,
    gstRate: profile.campaign_tax,
    cities: profile.city,
    logo: profile.image || '',
  };
}

export function convertDetailsDataToPayload(
  data: TransitAgencyDetailsData
): UpdateTransitProfilePayload {
  return {
    name: data.agencyName,
    tagline: data.tagline,
    description: data.description,
    campaign_tax: data.gstRate,
    city: data.cities.map(c => c.id),
    ...(data.logo && { image: data.logo }),
  };
}

export function validateAgencyProfile(data: TransitAgencyDetailsData): FormValidationResult {
  const errors: ValidationError[] = [];

  if (!data.agencyName || data.agencyName.trim() === '') {
    errors.push({ field: 'agencyName', message: 'Agency name is required' });
  }

  if (data.gstRate < 0 || data.gstRate > 100) {
    errors.push({ field: 'gstRate', message: 'GST rate must be between 0 and 100' });
  }

  if (data.cities.length === 0) {
    errors.push({ field: 'cities', message: 'At least one city must be selected' });
  }

  return { isValid: errors.length === 0, errors };
}

export function formatCityNames(cities: City[]): string {
  if (cities.length === 0) return 'No cities selected';
  if (cities.length === 1) return cities[0].name;
  if (cities.length === 2) return `${cities[0].name} and ${cities[1].name}`;
  return `${cities[0].name}, ${cities[1].name} and ${cities.length - 2} more`;
}

export function calculateCoverageArea(cities: City[]): string {
  const count = cities.length;
  if (count === 0) return 'No coverage';
  if (count === 1) return '1 city';
  return `${count} cities`;
}
