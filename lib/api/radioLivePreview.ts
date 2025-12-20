// lib/api/radioLivePreview.ts
import { API_ENDPOINTS, apiRequest, getAuthToken } from './config';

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
    const token = await getAuthToken();
    const url = `${API_ENDPOINTS.radio.livePreview.getField}?media_type=${mediaType}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `Get field failed: HTTP ${response.status}`
      );
    }
    
    return response.json();
  },

  // Get available days
  getDays: async () => {
    return apiRequest(API_ENDPOINTS.radio.days.getAll, {
      method: 'GET',
    });
  },

  // Calculate live preview pricing
  calculatePreview: async (params: LivePreviewRequest) => {
    const token = await getAuthToken();
    
    // Convert slots array to query string format
    const slotsParam = JSON.stringify(params.slots);
    
    // Build query params
    const queryParams = new URLSearchParams({
      media_type: params.media_type,
      ad_format: params.ad_format,
      slots: slotsParam,
      campaign_duration: params.campaign_duration.toString(),
      total_slots: params.total_slots.toString(),
    });
    
    // Add multiple days parameters
    params.days.forEach(day => {
      queryParams.append('days', day.toLowerCase());
    });

    const url = `${API_ENDPOINTS.radio.livePreview.calculate}?${queryParams.toString()}`;
    console.log('🔍 Live Preview URL:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `Calculate preview failed: HTTP ${response.status}`
      );
    }
    
    const data = await response.json();
    console.log('✅ Live Preview response:', data);
    
    return data;
  },
};