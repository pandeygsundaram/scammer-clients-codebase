// types/radio.ts
export interface AdFormat {
  id: string;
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

// Time Slot Types
export interface TimeSlot {
  id: string;
  name: string;
  description: string;
  time_range: string | null; // API uses this instead of start_time/end_time
  start_time?: string; // Keep for backward compatibility
  end_time?: string;   // Keep for backward compatibility
  percentage_change: number | null; // API uses this instead of multiplier
  multiplier?: number; // Keep for backward compatibility
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTimeSlotPayload {
  name: string;
  description: string;
  time_range?: string; // For API that uses time_range
  start_time?: string; // For API that uses separate times
  end_time?: string;
  percentage_change?: number; // For API that uses percentage_change
  multiplier?: number; // For API that uses multiplier
  is_active: boolean;
}
// types/radio.ts - Add these to your existing types file

// Live Preview Types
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

// Day Wise Rate Types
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