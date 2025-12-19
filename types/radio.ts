// types/radio.ts - COMPLETE UPDATED VERSION

// ============================================
// AD FORMAT TYPES
// ============================================

export interface AdFormat {
  id: string;
  media?: string; // Radio station ID
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  enable_immediately: boolean;
  is_active: boolean;
  
  // For range pricing
  min_duration?: number;
  max_duration?: number;
  
  // For all types
  base_duration?: number;
  price?: number;
  
  // For fixed pricing
  fixed_pricing?: FixedPricing[];
  adformat_fixed_price?: FixedPricing[]; // Backend might use this name
  
  // For range pricing
  range_pricing?: RangePricing;
  
  // For flexible pricing
  flexible_pricing?: FlexiblePricing;
  
  created_at?: string;
  updated_at?: string;
}

export interface FixedPricing {
  duration: number;
  price: number;
}

export interface RangePricing {
  min_duration: number;
  max_duration: number;
  price_per_unit: number;
}

export interface FlexiblePricing {
  base_price: number;
  price_per_unit: number;
}

export interface CreateAdFormatPayload {
  media?: string; // ✅ REQUIRED: Radio station ID
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  enable_immediately: boolean;
  
  // Optional fields based on duration_option
  min_duration?: number;
  max_duration?: number;
  base_duration?: number;
  price?: number;
  fixed_pricing?: FixedPricing[];
  adformat_fixed_price?: FixedPricing[]; // Backend might expect this name
  range_pricing?: RangePricing;
  flexible_pricing?: FlexiblePricing;
}

export interface AdFormatResponse {
  status: boolean;
  message: string;
  data: AdFormat;
}

export interface AdFormatsListResponse {
  status: boolean;
  message?: string;
  data: AdFormat[] | {
    results?: AdFormat[];
    ad_formats?: AdFormat[];
    count?: number;
  };
}

// ============================================
// TIME SLOT TYPES - UPDATED
// ============================================

export interface TimeSlot {
  id: string;
  media?: string; // ✅ Radio station ID
  name: string;
  description: string;
  time_range?: string | null; // ✅ API format: "HH:MM - HH:MM"
  start_time?: string; // Keep for backward compatibility
  end_time?: string;   // Keep for backward compatibility
  percentage_change?: number | null; // ✅ API uses this instead of multiplier
  multiplier?: number; // Keep for backward compatibility
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTimeSlotPayload {
  media?: string; // ✅ Radio station ID
  name: string;
  description: string;
  time_range?: string; // ✅ For API that uses time_range: "HH:MM - HH:MM"
  start_time?: string; // For API that uses separate times
  end_time?: string;
  percentage_change?: number; // ✅ For API that uses percentage_change
  multiplier?: number; // For API that uses multiplier
  is_active: boolean;
}

export interface TimeSlotResponse {
  status: boolean;
  message: string;
  data: TimeSlot;
}

export interface TimeSlotsListResponse {
  status: boolean;
  message?: string;
  data: TimeSlot[] | {
    results?: TimeSlot[];
    time_slots?: TimeSlot[];
    count?: number;
  };
}

// ============================================
// DAY WISE RATE TYPES
// ============================================

export interface DayWiseRate {
  id: string;
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  multiplier: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateDayWiseRatePayload {
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  multiplier: number;
  is_active: boolean;
}

export interface DayWiseRateResponse {
  status: boolean;
  message: string;
  data: DayWiseRate;
}

export interface DayWiseRatesListResponse {
  status: boolean;
  message?: string;
  data: DayWiseRate[] | {
    results?: DayWiseRate[];
    day_wise_rates?: DayWiseRate[];
    count?: number;
  };
}

// ============================================
// LIVE PREVIEW TYPES
// ============================================

export interface LivePreviewField {
  id: string;
  name: string;
  description: string;
  frequency?: string;
  location?: string;
  listeners?: string;
  language?: string;
  demographics?: string;
  peak_time?: string;
  base_rate?: number;
  logo?: string;
  is_featured?: boolean;
}

export interface LivePreviewAdFormat {
  id: string;
  name: string;
  description: string;
  multiplier?: number;
  pricing_type: 'fixed' | 'range' | 'flexible';
}

export interface LivePreviewTimeSlot {
  id: string;
  name: string;
  time_range: string;
  percentage_change: number;
  is_active: boolean;
  available_slots?: number;
  price?: number;
}

export interface LivePreviewDay {
  id: string;
  name: string;
  short_name: string;
  is_weekend: boolean;
  multiplier?: number;
}

export interface TimeSlotSelection {
  id: string;
  number: number;
}

export interface LivePreviewRequest {
  media_type: 'radio';
  ad_format: string;
  slots: TimeSlotSelection[];
  days: string[];
  campaign_duration: number;
  total_slots: number;
}

export interface LivePreviewPricing {
  base_price: number;
  duration_multiplier: number;
  format_multiplier: number;
  time_slot_multiplier: number;
  day_multiplier: number;
  subtotal: number;
  total: number;
  per_slot_price: number;
}

export interface LivePreviewResponse {
  status: boolean;
  message: string;
  data: {
    pricing: LivePreviewPricing;
    breakdown: {
      ad_format: string;
      duration: string;
      campaign_days: number;
      total_slots: number;
      selected_days: string[];
      time_slots: Array<{
        name: string;
        time_range: string;
        slots_allocated: number;
        price: number;
      }>;
    };
  };
}

// ============================================
// RADIO STATION TYPES (for listing/details)
// ============================================

export interface RadioCity {
  id: string;
  name: string;
}

export interface RadioStation {
  id: string;
  name: string;
  freequency: string; // Note: API has typo - "freequency" instead of "frequency"
  city: RadioCity;
  primary_language: string | null;
  station_type: string; // "music", etc.
  total_listeners: string; // "2.5" (in millions)
  description: string;
  image: string;
  rating: string; // "4.5"
  base_rate: number; // 100.0
  total_slots: number;
}

export interface RadioListingResponse {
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
    results: RadioStation[];
  };
}

export interface RadioListingParams {
  media_type?: 'radio' | 'tv';
  page?: number;
  page_size?: number;
  search?: string;
  city?: string;
  language?: string;
  station_type?: string;
  sort_by?: string;
}

export interface TransformedRadioStation {
  id: string;
  name: string;
  frequency: string;
  city: string;
  language: string;
  type: string;
  listeners: string;
  reach: string;
  description: string;
  imageUrl: string;
  rating: number;
  price: number;
  priceLabel: string;
  slot: string;
  tags: string[];
}

// ============================================
// RADIO STATION DETAILS TYPES
// ============================================

export interface RadioStationDetails {
  id: string;
  name: string;
  freequency: string;
  city: RadioCity;
  primary_language: string | null;
  station_type: string;
  total_listeners: string;
  description: string;
  image: string;
  rating: string;
  base_rate: number;
  total_slots: number;
  
  // Additional details
  ad_formats?: AdFormat[];
  time_slots?: TimeSlot[];
  day_wise_rates?: DayWiseRate[];
  available_days?: string[];
}

export interface RadioStationDetailsResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: RadioStationDetails;
}

// ============================================
// RADIO COMPARE TYPES
// ============================================

export interface RadioCompareParams {
  media: string[]; // Array of radio station IDs
  ad_format?: string;
  time_slot?: string;
  days?: string[];
}

export interface ComparedRadioStation {
  id: string;
  name: string;
  frequency: string;
  city: string;
  language: string;
  type: string;
  listeners: string;
  reach: string;
  description: string;
  imageUrl: string;
  rating: number;
  base_price: number;
  
  // Comparison-specific data
  compared_price: number;
  price_breakdown?: {
    base_rate: number;
    format_multiplier?: number;
    time_slot_multiplier?: number;
    day_multiplier?: number;
    total: number;
  };
  
  // Selected options details
  selected_format?: {
    id: string;
    name: string;
    price: number;
  };
  selected_time_slot?: {
    id: string;
    name: string;
    time_range: string;
    percentage_change: number;
  };
  selected_days?: string[];
}

export interface RadioCompareResponse {
  status: boolean;
  status_code: number;
  message: string;
  data: {
    stations: ComparedRadioStation[];
    filters_applied?: {
      ad_format?: string;
      time_slot?: string;
      days?: string[];
    };
    comparison_summary?: {
      lowest_price: number;
      highest_price: number;
      average_price: number;
      total_stations: number;
    };
  };
}

// ============================================
// DAY TYPES (for ad-day endpoint)
// ============================================

export interface AdDay {
  id: string;
  name: string;
  short_name: string;
  day_of_week: number; // 0-6 (Sunday-Saturday)
  is_weekend: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateAdDayPayload {
  name: string;
  short_name: string;
  day_of_week: number;
  is_weekend: boolean;
  is_active: boolean;
}

export interface AdDayResponse {
  status: boolean;
  message: string;
  data: AdDay;
}

export interface AdDaysListResponse {
  status: boolean;
  message?: string;
  data: AdDay[] | {
    results?: AdDay[];
    ad_days?: AdDay[];
    count?: number;
  };
}

// ============================================
// UTILITY TYPES
// ============================================

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type DurationOption = 'fixed' | 'range' | 'flexible';

export type DurationUnit = 'second' | 'minute';

export type MediaType = 'radio' | 'tv';

export type StationType = 'music' | 'news' | 'sports' | 'talk' | 'entertainment';

// ============================================
// API RESPONSE WRAPPERS
// ============================================

export interface ApiResponse<T> {
  status: boolean;
  status_code?: number;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  status: boolean;
  message?: string;
  data: {
    results: T[];
    count: number;
    total_count?: number;
    links?: {
      next: string | null;
      previous: string | null;
    };
    page?: {
      next: number | null;
      previous: number | null;
    };
  };
}

export interface ErrorResponse {
  status: false;
  message: string;
  errors?: Record<string, string[]>;
}