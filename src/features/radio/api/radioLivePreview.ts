// lib/api/radioLivePreview.ts
import apiClient from "@/lib/api-client";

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

export const radioLivePreviewAPI = {
  // Get live preview field (station details)
  getField: async (mediaType: 'radio' = 'radio') => {
    const res = await apiClient.get('/api/radio/live-preview-fields/', {
      params: { media_type: mediaType }
    }) as any;
    return res.data || res;
  },

  // Get available days
  getDays: async () => {
    const res = await apiClient.get('/api/radio/day/') as any;
    return res.data || res;
  },

  // Calculate live preview pricing
  calculatePreview: async (params: LivePreviewRequest) => {
    const slotsParam = JSON.stringify(params.slots);
    
    // Build query params
    const queryParams: Record<string, any> = {
      media_type: params.media_type,
      ad_format: params.ad_format,
      slots: slotsParam,
      campaign_duration: params.campaign_duration.toString(),
      total_slots: params.total_slots.toString(),
      days: params.days.map(day => day.toLowerCase())
    };

    const res = await apiClient.get('/api/radio/live-preview/', {
      params: queryParams,
      paramsSerializer: {
        indexes: null // to support multiple days as ?days=a&days=b
      }
    }) as any;
    
    return res.data || res;
  },
};
