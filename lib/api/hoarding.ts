'use client';

import { API_BASE_URL, getAuthToken } from './config';

export const HOARDING_API_ENDPOINTS = {
  fields: {
    category: `${API_BASE_URL}/api/hoarding/fields/category/`,
    specialFeatures: `${API_BASE_URL}/api/hoarding/fields/special-features/`,
    mediaType: `${API_BASE_URL}/api/hoarding/fields/media-type/`,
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
  special_features: string[];
  current_status: 'available' | 'under_construction' | 'under_maintenance' | 'temporarily_unavailable' | 'active_currently_booked';
  available_from: string;
}

export interface PhysicalSpecsPayload {
  width: number;
  height: number;
  media_type: string;
  material_type?: string;
  frame_type?: string;
  hoarding_details: {
    lighting_type?: string;
    hoarding_type?: string;
    light_type?: string;
    num_of_lights?: number;
    pixel_pitch?: number;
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
  min_booking_duration: string;
  max_booking_duration: string;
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

export const hoardingAPI = {
  async getCategories(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.category, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getSpecialFeatures(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.specialFeatures, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getMediaTypes(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.mediaType, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getMaterials(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.materials, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getFrameTypes(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.frameType, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getAreaTypes(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.areaType, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getShelterTypes(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.shelterType, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getMetroAdFormats(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.metroAdFormat, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getRailwayAdFormats(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.fields.railwayAdFormat, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getCities(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.location.cities, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async getStates(): Promise<HoardingFieldOption[]> {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.location.states, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    return data.data.results;
  },

  async createBillboard(payload: CreateBillboardPayload) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.create, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to create billboard';
      try {
        const error = await response.json();
        console.error('API Error Response:', error);
        
        if (error.message) {
          errorMessage = error.message;
        } else if (error.error) {
          errorMessage = error.error;
        } else if (error.detail) {
          errorMessage = error.detail;
        } else if (error.errors) {
          errorMessage = JSON.stringify(error.errors);
        }
      } catch (e) {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }
      
      throw new Error(errorMessage);
    }
    
    return await response.json();
  },

  async updateBasicDetails(id: string, payload: Partial<CreateBillboardPayload> | any) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updateBasicDetails(id), {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update basic details');
    }
    
    return await response.json();
  },

  async updatePhysicalSpecs(id: string, payload: PhysicalSpecsPayload) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updatePhysicalSpecs(id), {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update physical specs');
    }
    
    return await response.json();
  },

  async updateLocation(id: string, payload: LocationDetailsPayload) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updateLocation(id), {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update location');
    }
    
    return await response.json();
  },

  async updatePricing(id: string, payload: PricingPayload) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updatePricing(id), {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update pricing');
    }
    
    return await response.json();
  },

  async uploadMedia(id: string, files: File[]) {
    const token = await getAuthToken();
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append(`media_files[${index}][type]`, 'image');
      formData.append(`media_files[${index}][file]`, file);
    });
    
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.updateMedia(id), {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to upload media');
    }
    
    return await response.json();
  },

  async fetchBasicDetails(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchBasicDetails(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await response.json();
  },

  async fetchPhysicalSpecs(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchPhysicalSpecs(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await response.json();
  },

  async fetchLocation(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchLocation(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await response.json();
  },

  async fetchPricing(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchPricing(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await response.json();
  },

  async fetchMedia(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchMedia(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await response.json();
  },

  async fetchReview(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.fetchReview(id), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await response.json();
  },

  async deleteBillboard(id: string) {
    const token = await getAuthToken();
    const response = await fetch(HOARDING_API_ENDPOINTS.billboard.delete(id), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete billboard');
    }
    
    return await response.json();
  },
};