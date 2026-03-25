// lib/api/radioCompare.ts

import { getAuthToken, API_ENDPOINTS } from './config';

// ============================================
// RADIO COMPARE TYPE DEFINITIONS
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
// API FUNCTIONS
// ============================================

/**
 * Compare multiple radio stations with optional filters
 */
export async function compareRadioStations(
  params: RadioCompareParams
): Promise<RadioCompareResponse> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error('No authentication token found. Please login first.');
    }

    if (!params.media || params.media.length < 2) {
      throw new Error('At least 2 radio stations are required for comparison');
    }

    if (params.media.length > 4) {
      throw new Error('Maximum 4 radio stations can be compared at once');
    }

    // Build query parameters
    const queryParams = new URLSearchParams();
    
    // Add media IDs (can be multiple)
    params.media.forEach(id => {
      queryParams.append('media', id);
    });

    // Add optional filters
    if (params.ad_format) {
      queryParams.append('ad_format', params.ad_format);
    }

    if (params.time_slot) {
      queryParams.append('time_slot', params.time_slot);
    }

    if (params.days && params.days.length > 0) {
      params.days.forEach(day => {
        queryParams.append('days', day);
      });
}

    const url = `${API_ENDPOINTS.radio.compare}?${queryParams.toString()}`;
    console.log('🔍 Compare radio stations URL:', url);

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
        errorData.message || `Failed to compare radio stations: HTTP ${response.status}`
      );
    }

    const data: RadioCompareResponse = await response.json();
    console.log('✅ Radio stations compared:', data);

    return data;

  } catch (error) {
    console.error('❌ Error comparing radio stations:', error);
    throw error;
  }
}

/**
 * Transform compare response to match UI expectations
 */
export function transformCompareData(
  apiResponse: RadioCompareResponse
): ComparedRadioStation[] {
  if (!apiResponse.data || !apiResponse.data.stations) {
    return [];
  }

  return apiResponse.data.stations.map(station => ({
    ...station,
    // Ensure all required fields are present
    frequency: station.frequency || 'N/A',
    city: station.city || 'Unknown',
    language: station.language || 'Multiple',
    type: station.type || 'General',
    listeners: station.listeners || '0',
    reach: station.reach || station.listeners || '0',
    imageUrl: station.imageUrl || '/placeholder-radio.png',
    rating: station.rating || 0,
  }));
}

/**
 * Helper: Check if comparison data is valid
 */
export function isValidCompareData(data: RadioCompareResponse): boolean {
  return (
    data &&
    data.status &&
    data.data &&
    Array.isArray(data.data.stations) &&
    data.data.stations.length >= 2
  );
}

/**
 * Helper: Get comparison summary statistics
 */
export function getComparisonStats(stations: ComparedRadioStation[]) {
  if (!stations || stations.length === 0) {
    return {
      lowest_price: 0,
      highest_price: 0,
      average_price: 0,
      total_stations: 0,
    };
  }

  const prices = stations.map(s => s.compared_price || s.base_price || 0);
  
  return {
    lowest_price: Math.min(...prices),
    highest_price: Math.max(...prices),
    average_price: prices.reduce((a, b) => a + b, 0) / prices.length,
    total_stations: stations.length,
  };
}

/**
 * Helper: Format price for display
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Helper: Calculate price difference percentage
 */
export function calculatePriceDifference(
  basePrice: number,
  comparedPrice: number
): {
  difference: number;
  percentage: number;
  isHigher: boolean;
} {
  const difference = comparedPrice - basePrice;
  const percentage = basePrice > 0 ? (difference / basePrice) * 100 : 0;
  
  return {
    difference: Math.abs(difference),
    percentage: Math.abs(percentage),
    isHigher: difference > 0,
  };
}