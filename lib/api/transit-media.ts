// lib/api/transit-media.ts

import { API_BASE_URL, getAuthToken } from './config';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface TransitMediaCity {
  id: string;
  name: string;
}

export interface TransitMediaAgency {
  id: string;
  name: string;
  tagline?: string;
  description?: string;
  city: TransitMediaCity[];
}

export interface TransitMediaImage {
  id: string;
  image: string;
}

export interface TransitMediaVehicleListItem {
  id: string;
  name: string;
  transit_mode: string;
  area: string;
  city: string;
  state: string;
  media: TransitMediaAgency;
  images: TransitMediaImage[];
}

export interface TransitMediaCategory {
  transit_mode: string;
  transit_mode_id: string;
  results_count: number;
  results: TransitMediaVehicleListItem[];
}

export interface TransitMediaListingResponse {
  status_code?: number;
  status?: boolean;
  message?: string;
  data?: TransitMediaCategory[];
}

// Ad Format Types
export interface AdFormatDiscount {
  id: string;
  min_qty: number;
  max_qty: number;
  discount: string;
  type: 'vehicle' | 'days';
}

export interface AdFormatDimension {
  id: number;
  hood_width: string;
  hood_height: string;
  back_size_width: string;
  back_size_height: string;
  side_size_width: string;
  side_size_height: string;
}

export interface VehicleDataItem {
  id: number;
  label: string;
  value: string;
}

export interface AdFormat {
  id: string;
  vehicle_detail: string;
  name: string;
  ad_spec_name?: string;
  description: string;
  material_specification?: string;
  cost_per_day: string;
  installation: string;
  maintenance?: string;
  tax: string;
  images: TransitMediaImage[];
  discount: {
    vehicle: AdFormatDiscount[];
    days: AdFormatDiscount[];
  };
  dimension?: AdFormatDimension;
  vehicle_data?: VehicleDataItem[];
}

export interface TransitMediaAdDetails {
  id: string;
  name: string;
  area: string;
  city: string;
  state: string;
  ad_format: AdFormat[];
  ad_format_selected: AdFormat;
}

export interface TransitMediaDetailsResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    ad_details: TransitMediaAdDetails;
    sub_total: number;
    installation: number;
    taxable_amount: number;
    gst: number;
    total: number;
  };
}

// ============================================
// API ENDPOINTS
// ============================================

const TRANSIT_MEDIA_ENDPOINTS = {
  listing: `${API_BASE_URL}/api/transit-mode/producer/transit-listing/`,
  details: (id: string) => `${API_BASE_URL}/api/transit-mode/producer/transit/${id}/`,
};

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Get transit media listing
 * @returns Promise with transit media categories
 */
export async function getTransitMediaListing(): Promise<TransitMediaCategory[]> {
  try {
    // ✅ FIXED: Await the async getAuthToken() function
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('Authentication required. Please login.');
    }

    console.log('🚀 Fetching transit media listing...');
    
    const response = await fetch(TRANSIT_MEDIA_ENDPOINTS.listing, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Transit media listing error:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      
      if (response.status === 401) {
        throw new Error('Session expired. Please login again.');
      }
      
      throw new Error(`Failed to fetch transit media: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Handle different response formats
    let categories: TransitMediaCategory[] = [];
    
    if (Array.isArray(data)) {
      categories = data;
    } else if (data.data && Array.isArray(data.data)) {
      categories = data.data;
    } else if (data.results && Array.isArray(data.results)) {
      categories = data.results;
    } else {
      console.warn('⚠️ Unexpected response format:', data);
      categories = [];
    }

    console.log('✅ Transit media listing loaded:', {
      categoriesCount: categories.length,
      totalVehicles: categories.reduce((sum, cat) => sum + cat.results_count, 0),
    });

    return categories;

  } catch (error) {
    console.error('❌ Error fetching transit media listing:', error);
    throw error;
  }
}

/**
 * Get transit media details with pricing calculation
 * @param id - Vehicle ID
 * @param params - Query parameters (duration, no_of_vehicles, ad_format)
 * @returns Promise with vehicle details and pricing
 */
export async function getTransitMediaDetails(
  id: string,
  params: {
    duration: number;
    no_of_vehicles: number;
    ad_format: string;
  }
): Promise<TransitMediaDetailsResponse> {
  try {
    // ✅ FIXED: Await the async getAuthToken() function
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('Authentication required. Please login.');
    }

    // Validate parameters
    if (!id) {
      throw new Error('Vehicle ID is required');
    }

    if (!params.ad_format) {
      throw new Error('Ad format is required');
    }

    if (params.duration < 1) {
      throw new Error('Duration must be at least 1 day');
    }

    if (params.no_of_vehicles < 1) {
      throw new Error('Number of vehicles must be at least 1');
    }

    // Build query string
    const queryParams = new URLSearchParams({
      duration: params.duration.toString(),
      no_of_vehicles: params.no_of_vehicles.toString(),
      ad_format: params.ad_format,
    });

    const url = `${TRANSIT_MEDIA_ENDPOINTS.details(id)}?${queryParams.toString()}`;

    console.log('🚀 Fetching transit media details:', {
      id,
      params,
      url,
    });

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Transit media details error:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      
      if (response.status === 401) {
        throw new Error('Session expired. Please login again.');
      }
      
      if (response.status === 404) {
        throw new Error('Vehicle not found');
      }
      
      throw new Error(`Failed to fetch vehicle details: ${response.statusText}`);
    }

    const data: TransitMediaDetailsResponse = await response.json();

    console.log('✅ Transit media details loaded:', {
      vehicleId: id,
      vehicleName: data.data.ad_details.name,
      totalCost: data.data.total,
    });

    return data;

  } catch (error) {
    console.error('❌ Error fetching transit media details:', error);
    throw error;
  }
}

/**
 * Convert API vehicle to frontend format
 */
export function convertApiVehicleToFrontend(
  apiVehicle: TransitMediaVehicleListItem,
  transitMode: string
): {
  id: string;
  type: 'autorickshaw' | 'tricycle' | 'cab' | 'bus' | 'metro' | 'mobile-van' | 'central-railway';
  name: string;
  branding_type: string;
  location: string;
  city: string;
  state: string;
  min_units: number;
  price_per_unit: number;
  rating: number;
  total_reviews: number;
  verified: boolean;
  provider: string;
  provider_type: string;
  image: string;
  availability: number;
} {
  // Get first image or use placeholder
  const image = apiVehicle.images?.[0]?.image || '/placeholder-vehicle.png';
  
  // Convert transit mode to type - normalize to match frontend type union
  const typeMap: Record<string, 'autorickshaw' | 'tricycle' | 'cab' | 'bus' | 'metro' | 'mobile-van' | 'central-railway'> = {
    'auto rickshaw': 'autorickshaw',
    'autorickshaw': 'autorickshaw',
    'tricycle': 'tricycle',
    'cab': 'cab',
    'bus': 'bus',
    'metro': 'metro',
    'metro train': 'metro',
    'mobile van': 'mobile-van',
    'mobile-van': 'mobile-van',
    'central railway': 'central-railway',
    'central-railway': 'central-railway',
  };
  
  const normalizedMode = transitMode.toLowerCase().replace(/\s+/g, ' ');
  const type = typeMap[normalizedMode] || 'autorickshaw';
  
  return {
    id: apiVehicle.id,
    type: type,
    name: apiVehicle.name,
    branding_type: 'Standard Branding',
    location: `${apiVehicle.area}, ${apiVehicle.city}, ${apiVehicle.state}`,
    city: apiVehicle.city,
    state: apiVehicle.state,
    min_units: 50, // Default - will be updated from ad format details
    price_per_unit: 2.5, // Default - will be calculated from API
    rating: 4.5,
    total_reviews: 100,
    verified: true,
    provider: apiVehicle.media.name,
    provider_type: 'Transit Media',
    image: image,
    availability: 150,
  };
}