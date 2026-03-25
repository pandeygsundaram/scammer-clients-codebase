// lib/api/hoarding.ts - WITH IMPROVED ERROR HANDLING + 422 VALIDATION ERROR SURFACING

'use client';

import { API_BASE_URL, getAuthToken } from './config';

export const HOARDING_API_ENDPOINTS = {
  fields: {
    category: `${API_BASE_URL}/api/hoarding/fields/category/`,
    specialFeatures: `${API_BASE_URL}/api/hoarding/fields/special-features/`,
    mediaType: `${API_BASE_URL}/api/hoarding/fields/media-type/?paginate=false`,
    materials: `${API_BASE_URL}/api/hoarding/fields/materials/`,
    frameType: `${API_BASE_URL}/api/hoarding/fields/frame-type/`,
    areaType: `${API_BASE_URL}/api/hoarding/fields/area-type/`,
    shelterType: `${API_BASE_URL}/api/hoarding/fields/shelter-type/`,
    metroAdFormat: `${API_BASE_URL}/api/hoarding/fields/metro-ad-format/`,
    railwayAdFormat: `${API_BASE_URL}/api/hoarding/fields/railway-ad-format/`,
  },
  
  location: {
    cities: `${API_BASE_URL}/api/hoarding/city-list/`,
    states: `${API_BASE_URL}/api/hoarding/state-list/`,
  },
  
  billboard: {
    create: `${API_BASE_URL}/api/hoarding/bill-board/`,
    list: `${API_BASE_URL}/api/hoarding/bill-board/`,
    getById: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/`,
    updateBasicDetails: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/basic-details/`,
    updatePhysicalSpecs: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/physical-specs/`,
    updateLocation: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/location/`,
    updatePricing: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/pricing/`,
    updateMedia: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/media/`,
    
    fetchBasicDetails: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/fetch/basic-details/`,
    fetchPhysicalSpecs: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/fetch/physical-specs/`,
    fetchLocation: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/fetch/location/`,
    fetchPricing: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/fetch/pricing/`,
    fetchMedia: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/fetch/media/`,
    fetchReview: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/fetch/review/`,
    
    removePricing: (pricingId: string) => `${API_BASE_URL}/api/hoarding/remove-pricing/${pricingId}/`,
    removeMedia: (mediaId: string) => `${API_BASE_URL}/api/hoarding/remove-media/${mediaId}/`,
    delete: (id: string) => `${API_BASE_URL}/api/hoarding/bill-board/${id}/`,
  },
};

export interface HoardingFieldOption {
  id: string;
  name: string;
  code?: string;
  description?: string;
}

export interface CreateBillboardPayload {
  name: string;
  billbord_unique: string;
  description: string;
  ownership_details: 'company_owned' | 'partner_vendor' | 'third_party_agreement';
  category: string[];
  special_features?: string[];
  current_status: 'available' | 'under_construction' | 'under_maintenance' | 'temporarily_unavailable' | 'active_currently_booked';
  available_from: string;
}

export interface PhysicalSpecsPayload {
  width: number | string;
  height: number | string;
  media_type: string;
  material_type?: string;
  frame_type?: string;
  hoarding_details?: {
    lighting_type?: string;
    hoarding_type?: string;
    light_type?: string;
    num_of_lights?: number | string;
    pixel_pitch?: number | string;
    led_source?: string;
    color_temp?: string;
    light_display?: string;
    height_from_ground?: string;
    viewing_distance?: string;
    viewing_angle?: string;
    [key: string]: any;
  };
}

export interface LocationDetailsPayload {
  location_details: {
    address_1: string;
    address_2?: string;
    area: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    latitude: string;
    longitude: string;
    area_type: string;
    vehicle_count: number;
    pedestrian_count: number;
    daily_impression: number;
    monthly_impression: number;
    yearly_impression: number;
  };
}

export interface PricingPayload {
  base_price: string;
  min_booking_duration?: string;
  max_booking_duration?: string;
  duration_pricing: Array<{
    days: number;
    discount_percentage: string;
  }>;
  additional_charge: {
    material_cost: number;
    base_installation_fee: number;
    installation_type: string;
    monthly_maintenance: number;
    include_in_package: boolean;
  };
}

// ─── Helper: extract human-readable error from any API error body ─────
// Handles DRF field-level validation errors (422), nested errors, and plain messages

function extractErrorMessage(errorData: any, fallback: string): string {
  if (!errorData) return fallback;

  // Simple top-level message fields
  if (typeof errorData.message === 'string' && errorData.message) return errorData.message;
  if (typeof errorData.error === 'string' && errorData.error) return errorData.error;
  if (typeof errorData.detail === 'string' && errorData.detail) return errorData.detail;

  // DRF-style field errors: { field: ["err1"] } or { data: { field: [...] } }
  const fieldErrors = errorData.data || errorData.errors || errorData;
  if (typeof fieldErrors === 'object' && fieldErrors !== null) {
    const messages: string[] = [];
    for (const [key, value] of Object.entries(fieldErrors)) {
      if (Array.isArray(value)) {
        messages.push(`${key}: ${value.join(', ')}`);
      } else if (typeof value === 'string') {
        messages.push(`${key}: ${value}`);
      } else if (typeof value === 'object' && value !== null) {
        // Nested object (e.g. hoarding_details: { lighting_type: ["required"] })
        for (const [subKey, subVal] of Object.entries(value as Record<string, any>)) {
          if (Array.isArray(subVal)) {
            messages.push(`${key}.${subKey}: ${subVal.join(', ')}`);
          } else if (typeof subVal === 'string') {
            messages.push(`${key}.${subKey}: ${subVal}`);
          }
        }
      }
    }
    if (messages.length > 0) return messages.join(' | ');
  }

  return fallback;
}

export const hoardingAPI = {
  // ============================================
  // FIELD OPTIONS
  // ============================================

  async getCategories(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.category, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  async getSpecialFeatures(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.specialFeatures, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch special features');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching special features:', error);
      throw error;
    }
  },

  async getMediaTypes(): Promise<HoardingFieldOption[]> {
  try {
    const token = await getAuthToken();

    const response = await fetch(
      HOARDING_API_ENDPOINTS.fields.mediaType,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!response.ok) throw new Error('Failed to fetch media types');

    const data = await response.json();

    // 🔥 Support BOTH paginated + non-paginated responses
    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.data?.results)) {
      return data.data.results;
    }

    console.warn('Unexpected media type response shape:', data);
    return [];
  } catch (error) {
    console.error('Error fetching media types:', error);
    throw error;
  }
},

  async getMaterials(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.materials, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch materials');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching materials:', error);
      throw error;
    }
  },

  async getFrameTypes(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.frameType, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch frame types');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching frame types:', error);
      throw error;
    }
  },

  async getAreaTypes(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.areaType, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch area types');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching area types:', error);
      throw error;
    }
  },

  async getShelterTypes(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.shelterType, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch shelter types');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching shelter types:', error);
      throw error;
    }
  },

  async getMetroAdFormats(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.metroAdFormat, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch metro ad formats');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching metro ad formats:', error);
      throw error;
    }
  },

  async getRailwayAdFormats(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.fields.railwayAdFormat, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch railway ad formats');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching railway ad formats:', error);
      throw error;
    }
  },

  // ============================================
  // LOCATION
  // ============================================

  async getCities(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.location.cities, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch cities');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching cities:', error);
      throw error;
    }
  },

  async getStates(): Promise<HoardingFieldOption[]> {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.location.states, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch states');
      const data = await response.json();
      return data.data.results;
    } catch (error) {
      console.error('Error fetching states:', error);
      throw error;
    }
  },

  // ============================================
  // BILLBOARD CRUD
  // ============================================

  async getBillboards() {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      console.log('📡 Fetching billboards from:', HOARDING_API_ENDPOINTS.billboard.list);
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.list, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📥 Billboard API response status:', response.status);

      if (response.status === 500) {
        console.error('❌ Backend error (500)');
        return {
          status_code: 500, status: false,
          message: 'Backend server error - please contact support',
          data: { results: [], count: 0, total_count: 0 },
        };
      }
      
      if (!response.ok) {
        let errorMessage = 'Failed to fetch billboards';
        try {
          const errorData = await response.json();
          console.error('❌ Billboard API Error:', errorData);
          errorMessage = extractErrorMessage(errorData, errorMessage);
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      console.log('✅ Billboards fetched successfully:', data);
      return data;
      
    } catch (error: any) {
      console.error('❌ Error in getBillboards:', error);
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        return {
          status_code: 0, status: false,
          message: 'Network error - please check your connection',
          data: { results: [], count: 0, total_count: 0 },
        };
      }
      throw error;
    }
  },

  async createBillboard(payload: CreateBillboardPayload) {
    try {
      const token = await getAuthToken();
      console.log('📡 Creating billboard with payload:', payload);
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.create, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        let errorData: any = {};
        try { errorData = await response.json(); } catch {}
        console.error(`❌ Create billboard error (${response.status}):`, JSON.stringify(errorData, null, 2));
        throw new Error(extractErrorMessage(errorData, 'Failed to create billboard'));
      }
      
      const data = await response.json();
      console.log('✅ Billboard created:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Error creating billboard:', error);
      throw error;
    }
  },

  async updateBasicDetails(id: string, payload: any) {
    try {
      const token = await getAuthToken();
      console.log('📡 Updating basic details:', payload);
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updateBasicDetails(id), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        let errorData: any = {};
        try { errorData = await response.json(); } catch {}
        console.error(`❌ Update basic details error (${response.status}):`, JSON.stringify(errorData, null, 2));
        throw new Error(extractErrorMessage(errorData, 'Failed to update basic details'));
      }
      
      return await response.json();
    } catch (error: any) {
      console.error('❌ Error updating basic details:', error);
      throw error;
    }
  },

  async updatePhysicalSpecs(id: string, payload: PhysicalSpecsPayload) {
    try {
      const token = await getAuthToken();
      
      // Log the exact payload being sent so we can debug 422s
      console.log('📡 Updating physical specs — full payload:', JSON.stringify(payload, null, 2));
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updatePhysicalSpecs(id), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        // ── CRITICAL: Read and log the FULL error body for 422s ──
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {
          // body might not be JSON
        }
        console.error(`❌ Physical specs error (HTTP ${response.status}):`, JSON.stringify(errorData, null, 2));
        throw new Error(extractErrorMessage(errorData, `Failed to update physical specs (HTTP ${response.status})`));
      }
      
      const data = await response.json();
      console.log('✅ Physical specs updated:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Error updating physical specs:', error);
      throw error;
    }
  },

  async updateLocation(id: string, payload: LocationDetailsPayload) {
    try {
      const token = await getAuthToken();
      console.log('📡 Updating location:', JSON.stringify(payload, null, 2));
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updateLocation(id), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        let errorData: any = {};
        try { errorData = await response.json(); } catch {}
        console.error(`❌ Location error (${response.status}):`, JSON.stringify(errorData, null, 2));
        throw new Error(extractErrorMessage(errorData, `Failed to update location (HTTP ${response.status})`));
      }
      
      return await response.json();
    } catch (error: any) {
      console.error('❌ Error updating location:', error);
      throw error;
    }
  },

  async updatePricing(id: string, payload: PricingPayload) {
    try {
      const token = await getAuthToken();
      console.log('📡 Updating pricing:', JSON.stringify(payload, null, 2));
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updatePricing(id), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        let errorData: any = {};
        try { errorData = await response.json(); } catch {}
        console.error(`❌ Pricing error (${response.status}):`, JSON.stringify(errorData, null, 2));
        throw new Error(extractErrorMessage(errorData, `Failed to update pricing (HTTP ${response.status})`));
      }
      
      return await response.json();
    } catch (error: any) {
      console.error('❌ Error updating pricing:', error);
      throw error;
    }
  },

  async uploadMedia(id: string, files: File[]) {
    try {
      const token = await getAuthToken();
      const formData = new FormData();
      
      files.forEach((file, index) => {
        formData.append(`media_files[${index}][type]`, 'image');
        formData.append(`media_files[${index}][file]`, file);
      });
      
      console.log('📡 Uploading media files...');
      
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updateMedia(id), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        let errorData: any = {};
        try { errorData = await response.json(); } catch {}
        console.error(`❌ Media upload error (${response.status}):`, errorData);
        throw new Error(extractErrorMessage(errorData, 'Failed to upload media'));
      }
      
      return await response.json();
    } catch (error: any) {
      console.error('❌ Error uploading media:', error);
      throw error;
    }
  },

  // ============================================
  // FETCH SPECIFIC DATA
  // ============================================

  async fetchBasicDetails(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchBasicDetails(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch basic details');
      return await response.json();
    } catch (error) {
      console.error('Error fetching basic details:', error);
      throw error;
    }
  },

  async fetchPhysicalSpecs(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchPhysicalSpecs(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch physical specs');
      return await response.json();
    } catch (error) {
      console.error('Error fetching physical specs:', error);
      throw error;
    }
  },

  async fetchLocation(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchLocation(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch location');
      return await response.json();
    } catch (error) {
      console.error('Error fetching location:', error);
      throw error;
    }
  },

  async fetchPricing(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchPricing(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch pricing');
      return await response.json();
    } catch (error) {
      console.error('Error fetching pricing:', error);
      throw error;
    }
  },

  async fetchMedia(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchMedia(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch media');
      return await response.json();
    } catch (error) {
      console.error('Error fetching media:', error);
      throw error;
    }
  },

  async fetchReview(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchReview(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch review');
      return await response.json();
    } catch (error) {
      console.error('Error fetching review:', error);
      throw error;
    }
  },

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  async deleteBillboard(id: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.delete(id), {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 204) {
        return { success: true, message: 'Billboard deleted successfully' };
      }

      if (response.ok) {
        try { return await response.json(); } catch {
          return { success: true, message: 'Billboard deleted successfully' };
        }
      }

      if (response.status === 500) {
        let errorBody: any = {};
        try {
          const text = await response.text();
          try { errorBody = JSON.parse(text); } catch {
            if (text.includes('delete_success_message')) {
              console.warn('⚠️ Backend bug: delete succeeded but response serialization failed.');
              return { success: true, message: 'Billboard deleted successfully' };
            }
          }
        } catch {}

        const errorMsg = errorBody?.message || errorBody?.detail || errorBody?.error || '';
        if (typeof errorMsg === 'string' && errorMsg.includes('delete_success_message')) {
          console.warn('⚠️ Backend bug: delete succeeded but response serialization failed.');
          return { success: true, message: 'Billboard deleted successfully' };
        }
        throw new Error(errorMsg || 'Server error while deleting billboard');
      }

      let errorMessage = 'Failed to delete billboard';
      try {
        const errorData = await response.json();
        errorMessage = extractErrorMessage(errorData, errorMessage);
      } catch {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    } catch (error: any) {
      console.error('❌ Error deleting billboard:', error);
      throw error;
    }
  },

  async removePricing(pricingId: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.removePricing(pricingId), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 204) return { success: true, message: 'Pricing removed successfully' };
      if (!response.ok) {
        let errorMessage = 'Failed to remove pricing';
        try { const err = await response.json(); errorMessage = extractErrorMessage(err, errorMessage); } catch {}
        throw new Error(errorMessage);
      }
      try { return await response.json(); } catch {
        return { success: true, message: 'Pricing removed successfully' };
      }
    } catch (error: any) {
      console.error('❌ Error removing pricing:', error);
      throw error;
    }
  },

  async removeMedia(mediaId: string) {
    try {
      const token = await getAuthToken();
      const response = await fetch(HOARDING_API_ENDPOINTS.billboard.removeMedia(mediaId), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 204) return { success: true, message: 'Media removed successfully' };
      if (!response.ok) {
        let errorMessage = 'Failed to remove media';
        try { const err = await response.json(); errorMessage = extractErrorMessage(err, errorMessage); } catch {}
        throw new Error(errorMessage);
      }
      try { return await response.json(); } catch {
        return { success: true, message: 'Media removed successfully' };
      }
    } catch (error: any) {
      console.error('❌ Error removing media:', error);
      throw error;
    }
  },
};