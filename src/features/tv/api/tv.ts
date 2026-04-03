import apiClient from "@/lib/api-client";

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
    const res: any = await apiClient.get('/broadcast-media/producer/listing/', {
      params: {
        media_type: 'tv',
        ...params
      }
    });
    console.log('✅ TV stations fetched:', res.data.count, 'stations');
    return res;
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
    const res: any = await apiClient.get(`/broadcast-media/producer/details/${id}/`);
    console.log('✅ TV station details fetched');
    return res;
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
    const res: any = await apiClient.get('/broadcast-media/ad-format/');
    console.log('✅ TV ad formats fetched');
    return res.data || res;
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
