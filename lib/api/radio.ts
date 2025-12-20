// lib/api/radio.ts

import { getAuthToken } from './config';

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL;

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface RadioCity {
  id: string;
  name: string;
}

export interface RadioLanguage {
  id: string;
  name: string;
}

export interface RadioStation {
  id: string;
  name: string;
  freequency: string; // Note: API has typo - "freequency" instead of "frequency"
  city: RadioCity | string; // ✅ Can be object or string
  primary_language: RadioLanguage | string | null; // ✅ Can be object, string, or null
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

// Station details response type
interface AdFormatDetail {
  id: string;
  name: string;
  description: string;
  price: number;
  adformat_fixed_price: Array<{
    duration: number;
    price: number;
  }>;
}

interface TimeSlotDetail {
  id: string;
  name: string;
  time_range: string;
  description: string;
  percentage_change: number;
}

export interface RadioDetailsResponse {
  status: boolean;
  status_code: number;
  message: string;
  data: {
    media_data: RadioStation;
    ad_formats: AdFormatDetail[];
    time_slot: TimeSlotDetail[];
  };
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Fetch radio stations listing from API
 */
export async function fetchRadioStations(
  params: RadioListingParams = {}
): Promise<RadioListingResponse> {
  try {
    const token = getAuthToken();

    if (!token) {
      throw new Error('No authentication token found. Please login first.');
    }

    // Build query parameters
    const queryParams = new URLSearchParams();
    queryParams.append('media_type', params.media_type || 'radio');

    if (params.page) queryParams.append('page', params.page.toString());
    if (params.page_size) queryParams.append('page_size', params.page_size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.city) queryParams.append('city', params.city);
    if (params.language) queryParams.append('language', params.language);
    if (params.station_type) queryParams.append('station_type', params.station_type);
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);

    const url = `${API_BASE_URL}/api/broadcast-media/producer/listing/?${queryParams.toString()}`;
    console.log('📡 Fetching radio stations:', url);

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
        errorData.message || `Failed to fetch radio stations: HTTP ${response.status}`
      );
    }

    const data: RadioListingResponse = await response.json();
    console.log('✅ Radio stations fetched:', data.data.count, 'stations');

    return data;

  } catch (error) {
    console.error('❌ Error fetching radio stations:', error);
    throw error;
  }
}

/**
 * Fetch radio station details by ID
 */
export async function fetchRadioStationDetails(id: string): Promise<RadioDetailsResponse> {
  try {
    const token = getAuthToken();

    if (!token) {
      throw new Error('No authentication token found. Please login first.');
    }

    const url = `${API_BASE_URL}/api/broadcast-media/producer/details/${id}/`;
    console.log('📡 Fetching radio station details:', url);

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
        errorData.message || `Failed to fetch station details: HTTP ${response.status}`
      );
    }

    const data: RadioDetailsResponse = await response.json();
    console.log('✅ Radio station details fetched');

    return data;

  } catch (error) {
    console.error('❌ Error fetching radio station details:', error);
    throw error;
  }
}

/**
 * Transform API data to match existing UI component expectations
 * ✅ FIXED: Properly handle city AND language as objects or strings
 */
export function transformRadioStation(apiStation: RadioStation): TransformedRadioStation {
  // ✅ Handle city - can be object {id, name} or string
  let cityName = 'Unknown';
  if (apiStation.city) {
    if (typeof apiStation.city === 'object' && 'name' in apiStation.city) {
      cityName = apiStation.city.name;
    } else if (typeof apiStation.city === 'string') {
      cityName = apiStation.city;
    }
  }

  // ✅ Handle language - can be object {id, name}, string, or null
  let languageName = 'Multiple';
  if (apiStation.primary_language) {
    if (typeof apiStation.primary_language === 'object' && apiStation.primary_language !== null && 'name' in apiStation.primary_language) {
      languageName = apiStation.primary_language.name;
    } else if (typeof apiStation.primary_language === 'string') {
      languageName = apiStation.primary_language;
    }
  }

  // ✅ Ensure all values are primitive types (strings/numbers)
  return {
    id: String(apiStation.id),
    name: String(apiStation.name),
    frequency: String(apiStation.freequency || 'N/A'), // Note: API has typo
    city: String(cityName),
    language: String(languageName),
    type: String(apiStation.station_type || 'Unknown'),
    listeners: String(apiStation.total_listeners || '0'),
    reach: `${apiStation.total_listeners || '0'}M+`,
    description: String(apiStation.description || ''),
    imageUrl: String(apiStation.image || ''),
    rating: parseFloat(apiStation.rating) || 0,
    price: Number(apiStation.base_rate) || 0,
    priceLabel: 'per 30 sec spot',
    slot: (apiStation.total_slots || 0) > 0 ? 'Prime Time' : 'Regular',
    tags: [
      parseFloat(apiStation.rating) >= 4.5 ? 'Popular' : '',
      parseFloat(apiStation.total_listeners) >= 2.0 ? 'High Reach' : '',
    ].filter(Boolean),
  };
}