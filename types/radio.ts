// types/radio.ts

// ============================================
// DURATION PRICE TYPE
// ============================================

export interface DurationPrice {
  duration: string;
  price: number;
}

// ============================================
// AD FORMAT TYPES
// ============================================

export interface AdFormat {
  id: string;
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  min_duration?: number;
  max_duration?: number;
  base_duration: number;
  price: number;
  enable_immediately: boolean;
  is_active?: boolean; // Added for toggle status
  adformat_fixed_price?: DurationPrice[]; // Array of duration-price objects
  created_at?: string;
  updated_at?: string;
}

export interface CreateAdFormatPayload {
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  min_duration?: number;
  max_duration?: number;
  base_duration: number;
  price: number;
  enable_immediately: boolean;
  adformat_fixed_price?: DurationPrice[]; // Array of duration-price objects
}

export interface AdFormatResponse {
  status: boolean;
  message?: string;
  data: AdFormat;
}

export interface AdFormatsListResponse {
  status: boolean;
  message?: string;
  data: AdFormat[] | {
    results?: AdFormat[];
    count?: number;
    next?: string | null;
    previous?: string | null;
  };
}

// ============================================
// TIME SLOT TYPES
// ============================================

export interface TimeSlot {
  id: string;
  name: string;
  time_range: string;
  description?: string;
  percentage_change?: number;
  is_active?: boolean; // Added for toggle status
  created_at?: string;
  updated_at?: string;
}

export interface CreateTimeSlotPayload {
  name: string;
  time_range: string;
  description?: string;
  percentage_change?: number;
  is_active?: boolean; // Added for toggle status
}

export interface TimeSlotResponse {
  status: boolean;
  message?: string;
  data: TimeSlot;
}

export interface TimeSlotsListResponse {
  status: boolean;
  message?: string;
  data: TimeSlot[] | {
    results?: TimeSlot[];
    count?: number;
    next?: string | null;
    previous?: string | null;
  };
}

// ============================================
// DAY-WISE RATE TYPES
// ============================================

export interface DayWiseRate {
  id: string;
  ad_format: string;
  day: string;
  slot: string;
  percentage_change: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateDayWiseRatePayload {
  ad_format: string;
  day: string;
  slot: string;
  percentage_change: number;
}

export interface DayWiseRateResponse {
  status: boolean;
  message?: string;
  data: DayWiseRate;
}

export interface DayWiseRatesListResponse {
  status: boolean;
  message?: string;
  data: DayWiseRate[] | {
    results?: DayWiseRate[];
    count?: number;
    next?: string | null;
    previous?: string | null;
  };
}

// ============================================
// LIVE PREVIEW TYPES
// ============================================

export interface StationMedia {
  id: string;
  name: string;
  freequency?: string;
  city?: string;
  primary_language?: string;
  station_type?: string;
  total_listeners?: string;
  description?: string;
  rating?: string;
}

export interface LivePreviewAdFormat {
  id: string;
  name: string;
  description?: string;
  price: number;
  adformat_fixed_price?: DurationPrice[];
}

export interface LivePreviewTimeSlot {
  id: string;
  name: string;
  time_range: string;
  description?: string;
  percentage_change?: number;
}

export interface LivePreviewField {
  media: StationMedia;
  ad_formats: LivePreviewAdFormat[];
  time_slot: LivePreviewTimeSlot[];
}

export interface LivePreviewFieldResponse {
  status: boolean;
  message?: string;
  data: LivePreviewField;
}

export interface TimeSlotSelection {
  id: string;
  number: number;
}

export interface LivePreviewRequest {
  media_type: string;
  ad_format: string;
  slots: TimeSlotSelection[];
  days: string[];
  campaign_duration: number;
  total_slots: number;
}

export interface PriceBreakdown {
  base_price: number;
  duration_multiplier: number;
  day_multiplier: number;
  slot_multiplier: number;
  subtotal: number;
  total: number;
  per_slot_price: number;
  campaign_duration: number;
  total_slots: number;
  per_day_slots: number;
}

export interface LivePreviewResponse {
  status: boolean;
  message?: string;
  data: {
    pricing: PriceBreakdown;
    details?: any;
  };
}

// ============================================
// DAYS TYPES
// ============================================

export interface Day {
  id: string;
  name: string;
  short_name: string;
  is_weekend: boolean;
}

export interface DaysListResponse {
  status: boolean;
  message?: string;
  data: Day[] | {
    results?: Day[];
  };
}

// ============================================
// COMPONENT TYPES
// ============================================

export interface StationData {
  id: string;
  name: string;
  description?: string;
  frequency?: string;
  location?: string;
  listeners?: string;
  language?: string;
  demographics?: string;
  peak_time?: string;
  base_rate?: number;
  is_featured?: boolean;
}

export interface DayRate {
  day: string;
  dayFull: string;
  percentage: number;
  saved: boolean;
}

export interface Duration {
  value: string;
  seconds: number;
  multiplier: number;
}

// ============================================
// FILTER & SEARCH TYPES
// ============================================

export interface FilterOptions {
  status?: 'all' | 'active' | 'inactive';
  duration?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  searchQuery?: string;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiError {
  status: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface ApiSuccess<T = any> {
  status: true;
  message?: string;
  data: T;
}

export type ApiResponse<T = any> = ApiSuccess<T> | ApiError;

// ============================================
// FORM TYPES
// ============================================

export interface AdFormatFormData {
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  min_duration: number;
  max_duration: number;
  base_duration: number;
  price: number;
  enable_immediately: boolean;
  adformat_fixed_price?: DurationPrice[];
}

export interface TimeSlotFormData {
  name: string;
  time_range: string;
  description?: string;
  percentage_change?: number;
  is_active?: boolean;
}

export interface DayWiseRateFormData {
  ad_format: string;
  day: string;
  slot: string;
  percentage_change: number;
}

// ============================================
// CHART/STATS TYPES
// ============================================

export interface PricingStats {
  totalFormats: number;
  activeFormats: number;
  totalSlots: number;
  averagePrice: number;
}

export interface ChartData {
  label: string;
  value: number;
  color?: string;
}

// ============================================
// VALIDATION TYPES
// ============================================

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ============================================
// UTILITY TYPES
// ============================================

export type SortOrder = 'asc' | 'desc';

export type SortField = 'name' | 'price' | 'created_at' | 'updated_at';

export interface SortOptions {
  field: SortField;
  order: SortOrder;
}

// ============================================
// EXPORT ALL
// ============================================

export type {
  // Re-export all types for convenience
};