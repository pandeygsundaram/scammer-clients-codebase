// lib/api/tv.ts

import { getAuthToken } from './config';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface TVCity {
  id: string;
  name: string;
}

export interface TVStation {
  id: string;
  name: string;
  channel_number?: string;
  city: TVCity;
  primary_language: string | null;
  station_type: string;
  total_viewers: string;
  description: string;
  image: string;
  rating: string;
  base_rate: number;
  total_slots: number;
}

export interface TVListingResponse {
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
    results: TVStation[];
  };
}

export interface TVListingParams {
  media_type?: 'tv' | 'radio';
  page?: number;
  page_size?: number;
  search?: string;
  city?: string;
  language?: string;
  station_type?: string;
  sort_by?: string;
}

export interface TransformedTVStation {
  id: string;
  name: string;
  channelNumber: string;
  city: string;
  language: string;
  type: string;
  viewers: string;
  reach: string;
  description: string;
  imageUrl: string;
  rating: number;
  price: number;
  priceLabel: string;
  slot: string;
  tags: string[];
}

// Ad Format for TV
export interface TVAdFormat {
  id: string;
  name: string;
  description: string;
  duration_option: string[];
  max_duration: number;
  min_duration: number;
  base_duration: number;
  price: number;
  enable_immediately: boolean;
  image: string;
}

// Time Slot for TV
interface TimeSlotDetail {
  id: string;
  name: string;
  time_range: string;
  description: string;
  percentage_change: number;
}

export interface TVDetailsResponse {
  status: boolean;
  status_code: number;
  message: string;
  data: {
    media_data: TVStation;
    ad_formats: TVAdFormat[];
    time_slot: TimeSlotDetail[];
  };
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Fetch TV stations listing from API
 */
export async function fetchTVStations(
  params: TVListingParams = {}
): Promise<TVListingResponse> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error('No authentication token found. Please login first.');
    }

    // Build query parameters
    const queryParams = new URLSearchParams();
    queryParams.append('media_type', 'tv');

    if (params.page) queryParams.append('page', params.page.toString());
    if (params.page_size) queryParams.append('page_size', params.page_size.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.city) queryParams.append('city', params.city);
    if (params.language) queryParams.append('language', params.language);
    if (params.station_type) queryParams.append('station_type', params.station_type);
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);

    const url = `${API_BASE_URL}/broadcast-media/producer/listing/?${queryParams.toString()}`;
    console.log('📡 Fetching TV stations:', url);
    console.log('📡 Query params:', Object.fromEntries(queryParams.entries()));

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Response status:', response.status);
    console.log('📡 Response ok:', response.ok);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Error response:', errorData);
      throw new Error(
        errorData.message || `Failed to fetch TV stations: HTTP ${response.status}`
      );
    }

    const data: TVListingResponse = await response.json();
    console.log('✅ TV stations fetched:', data.data.count, 'stations');
    console.log('✅ Results array length:', data.data.results.length);
    console.log('✅ First TV station:', data.data.results[0]);

    return data;

  } catch (error) {
    console.error('❌ Error fetching TV stations:', error);
    throw error;
  }
}

/**
 * Fetch TV station details by ID
 */
export async function fetchTVStationDetails(id: string): Promise<TVDetailsResponse> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error('No authentication token found. Please login first.');
    }

    const url = `${API_BASE_URL}/broadcast-media/producer/details/${id}/`;
    console.log('📡 Fetching TV station details:', url);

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

    const data: TVDetailsResponse = await response.json();
    console.log('✅ TV station details fetched');

    return data;

  } catch (error) {
    console.error('❌ Error fetching TV station details:', error);
    throw error;
  }
}

/**
 * Fetch TV ad formats
 */
export async function fetchTVAdFormats(): Promise<TVAdFormat[]> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error('No authentication token found. Please login first.');
    }

    const url = `${API_BASE_URL}/broadcast-media/ad-format/`;
    console.log('📡 Fetching TV ad formats:', url);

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
        errorData.message || `Failed to fetch ad formats: HTTP ${response.status}`
      );
    }

    const data = await response.json();
    console.log('✅ TV ad formats fetched');

    return data.data || data;

  } catch (error) {
    console.error('❌ Error fetching TV ad formats:', error);
    throw error;
  }
}

/**
 * Transform API data to match UI component expectations
 */
export function transformTVStation(apiStation: TVStation): TransformedTVStation {
  return {
    id: apiStation.id,
    name: apiStation.name,
    channelNumber: apiStation.channel_number || 'N/A',
    city: apiStation.city.name,
    language: apiStation.primary_language || 'Multiple',
    type: apiStation.station_type,
    viewers: apiStation.total_viewers,
    reach: `${apiStation.total_viewers}M+`,
    description: apiStation.description,
    imageUrl: apiStation.image,
    rating: parseFloat(apiStation.rating) || 0,
    price: apiStation.base_rate,
    priceLabel: 'per 30 sec spot',
    slot: apiStation.total_slots > 0 ? 'Prime Time' : 'Regular',
    tags: [
      parseFloat(apiStation.rating) >= 4.5 ? 'Popular' : '',
      parseFloat(apiStation.total_viewers) >= 5.0 ? 'High Reach' : '',
    ].filter(Boolean),
  };
}