// lib/api/config.ts - COMPLETE UPDATED VERSION WITH AGENCY PROFILE

import axios from "axios";
import apiClient from "../api-client";
import { 
  getAuthToken, 
  getAuthTokenSilent, 
  clearAuthData, 
  isAuthenticated, 
  getAuthHeaderValue 
} from "./auth-utils";

export { 
  getAuthToken, 
  getAuthTokenSilent, 
  clearAuthData, 
  isAuthenticated, 
  getAuthHeaderValue 
};

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL;

// Validate that the API URL is configured
if (!API_BASE_URL) {
  throw new Error(
    'NEXT_PUBLIC_DJANGO_BASE_URL is not configured. Please set it in your .env file.'
  );
}

export { API_BASE_URL };

// ============================================
// API ENDPOINTS
// ============================================

export const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    sendOTP: `${API_BASE_URL}/api/users/login/`,
    verifyOTP: `${API_BASE_URL}/api/users/verify_login_otp/`,
    getToken: '/api/auth/get-token', // NextAuth token endpoint
    getProfile: `${API_BASE_URL}/api/users/profile/`, // User profile with agency
  },
// ============================================
  // SEO / PUBLIC PRESENCE ENDPOINTS
  // ============================================
  seo: {
    agencyProfile: {
      get:    `${API_BASE_URL}/api/seo/producer/agency-profile/`,
      update: `${API_BASE_URL}/api/seo/producer/agency-profile/`,
    },
  },
  // ============================================
  // SOCIAL MEDIA ENDPOINTS
  // ============================================
  socialMedia: {
    platformList: `${API_BASE_URL}/api/social-media/platform-list/`,
    socialMediaAd: `${API_BASE_URL}/api/social-media/social-media-ad/`,
    packageDetail: (id: string) => `${API_BASE_URL}/api/social-media/social-media-ad/${id}/`,
  },
    // ============================================
  // Hoarding ENDPOINTS
  // ============================================
    hoardingProducer: {
    billboardListing: `${API_BASE_URL}/api/hoarding/producer/billboard-listing/`,
    hoardingDetail: (id: string) => `${API_BASE_URL}/api/hoarding/producer/hoardings/${id}/`,
    compare: `${API_BASE_URL}/api/hoarding/producer/hoardings/compare/`,
  },

  // ============================================
  // WEB PORTALS ENDPOINTS
  // ============================================
  webPortals: {
    listing: `${API_BASE_URL}/api/web-portals/web-portal/`,
    contentPriority: `${API_BASE_URL}/api/web-portals/content-priority/`,
    contentRequirements: `${API_BASE_URL}/api/web-portals/content-requirements/`,
    adType: `${API_BASE_URL}/api/web-portals/ad-type/`,
    adPrice: `${API_BASE_URL}/api/web-portals/ad-price/`,
    targeting: `${API_BASE_URL}/api/web-portals/targeting/`,
    campaignDuration: `${API_BASE_URL}/api/web-portals/campaign-duration/`,
    premiumAdOn: `${API_BASE_URL}/api/web-portals/premium-ad-on/`,
  },

  // ============================================
  // NEWSPAPER ENDPOINTS
  // ============================================
  newsAgency: {
    getListing: `${API_BASE_URL}/api/newspaper/newsagency-listing/`,
    getDetails: (id: string | number) => `${API_BASE_URL}/api/newspaper/newsagency-details/${id}/`,
  },

  // Compare Media endpoints
  compareMedia: {
    compare: `${API_BASE_URL}/api/newspaper/compare-media/`,
  },

  // Live Preview endpoints
  livePreview: {
    getFields: `${API_BASE_URL}/api/newspaper/live-preview-fields/`,
    get: `${API_BASE_URL}/api/newspaper/live-preview/`,
  },

  // Ad Format endpoints
  adFormat: {
    getAll: `${API_BASE_URL}/api/newspaper/ad-format/`,
    getById: (id: string | number) => `${API_BASE_URL}/api/newspaper/ad-format/${id}/`,
    create: `${API_BASE_URL}/api/newspaper/ad-format/`,
    update: (id: string | number) => `${API_BASE_URL}/api/newspaper/ad-format/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/api/newspaper/ad-format/${id}/`,
  },

  // Ad Position endpoints
  adPosition: {
    getAll: `${API_BASE_URL}/api/newspaper/ad-position/`,
    getById: (id: string) => `${API_BASE_URL}/api/newspaper/ad-position/${id}/`,
    create: `${API_BASE_URL}/api/newspaper/ad-position/`,
    update: (id: string) => `${API_BASE_URL}/api/newspaper/ad-position/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/api/newspaper/ad-position/${id}/`,
  },

  // Ad Category endpoints
  adCategory: {
    getAll: `${API_BASE_URL}/api/newspaper/ad-category/`,
    getById: (id: string) => `${API_BASE_URL}/api/newspaper/ad-category/${id}/`,
    create: `${API_BASE_URL}/api/newspaper/ad-category/`,
    update: (id: string) => `${API_BASE_URL}/api/newspaper/ad-category/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/api/newspaper/ad-category/${id}/`,
  },

  // Ad Day endpoints
  adDay: {
    getAll: `${API_BASE_URL}/api/newspaper/ad-day/`,
    getById: (id: string) => `${API_BASE_URL}/api/newspaper/ad-day/${id}/`,
    create: `${API_BASE_URL}/api/newspaper/ad-day/`,
    update: (id: string) => `${API_BASE_URL}/api/newspaper/ad-day/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/api/newspaper/ad-day/${id}/`,
  },

  // Ad Special Day endpoints
  adSpecialDay: {
    getAll: `${API_BASE_URL}/api/newspaper/ad-special-day/`,
    getById: (id: string) => `${API_BASE_URL}/api/newspaper/ad-special-day/${id}/`,
    create: `${API_BASE_URL}/api/newspaper/ad-special-day/`,
    update: (id: string) => `${API_BASE_URL}/api/newspaper/ad-special-day/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/api/newspaper/ad-special-day/${id}/`,
  },

  // Agency Profile endpoints (for GST configuration)
  agencyProfile: {
    get: `${API_BASE_URL}/api/newspaper/agency-profile/`,
    update: `${API_BASE_URL}/api/newspaper/agency-profile/`,
  },

  // Cart endpoints
  cart: {
    getAll: `${API_BASE_URL}/api/cart/producer/cart/`,
    getById: (id: string | number) => `${API_BASE_URL}/api/cart/producer/cart/${id}/`,
    create: `${API_BASE_URL}/api/cart/producer/cart/`,
    update: (id: string | number) => `${API_BASE_URL}/api/cart/producer/cart/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/api/cart/producer/cart/${id}/`,
  },

  // ============================================
  // RADIO/BROADCAST MEDIA ENDPOINTS
  // ============================================
  radio: {
    // Radio Listing & Details
    listing: `${API_BASE_URL}/api/broadcast-media/producer/listing/`,
    details: (id: string) => `${API_BASE_URL}/api/broadcast-media/producer/details/${id}/`,

    // Radio Compare
    compare: `${API_BASE_URL}/api/broadcast-media/producer/compare/`,

    // Fields List
    fieldsList: `${API_BASE_URL}/api/broadcast-media/producer/fields/`,
    // Radio Profile endpoints (for station setup)
    profile: {
      get: `${API_BASE_URL}/api/broadcast-media/agency-profile/`,
      update: `${API_BASE_URL}/api/broadcast-media/agency-profile/`,
    },
    // Ad Format endpoints
    adFormat: {
      getAll: `${API_BASE_URL}/api/broadcast-media/ad-format/`,
      getById: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-format/${id}/`,
      create: `${API_BASE_URL}/api/broadcast-media/ad-format/`,
      update: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-format/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-format/${id}/`,
    },

    // Time Slots endpoints
    timeSlots: {
      getAll: `${API_BASE_URL}/api/broadcast-media/ad-time-slot/`,
      getById: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-time-slot/${id}/`,
      create: `${API_BASE_URL}/api/broadcast-media/ad-time-slot/`,
      update: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-time-slot/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-time-slot/${id}/`,
    },

    // Day Wise Rates endpoints
    dayWiseRates: {
      getAll: `${API_BASE_URL}/api/broadcast-media/day-wise-rate/`,
      getById: (id: string) => `${API_BASE_URL}/api/broadcast-media/day-wise-rate/${id}/`,
      create: `${API_BASE_URL}/api/broadcast-media/day-wise-rate/`,
      update: (id: string) => `${API_BASE_URL}/api/broadcast-media/day-wise-rate/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/api/broadcast-media/day-wise-rate/${id}/`,
    },

    // Days endpoints
    days: {
      getAll: `${API_BASE_URL}/api/broadcast-media/ad-day/`,
      getById: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-day/${id}/`,
      create: `${API_BASE_URL}/api/broadcast-media/ad-day/`,
      update: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-day/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/api/broadcast-media/ad-day/${id}/`,
    },

    // Live Preview endpoints
    livePreview: {
      getField: `${API_BASE_URL}/api/broadcast-media/live-preview-field/`,
      calculate: `${API_BASE_URL}/api/broadcast-media/live-preview/`,
    },
  },

  // ============================================
  // TRANSIT MEDIA ENDPOINTS
  // ============================================
  transitMedia: {
     profile: {
      get: `${API_BASE_URL}/api/transit-mode/agency-profile/`,
      update: `${API_BASE_URL}/api/transit-mode/agency-profile/`,
    },
    // Transit Modes (Vehicle Types)
    transitModes: `${API_BASE_URL}/api/transit-mode/transit-mode/`,

    // Transit Management (Vehicle CRUD)
    management: {
      list: `${API_BASE_URL}/api/transit-mode/transit-management/`,
      create: `${API_BASE_URL}/api/transit-mode/transit-management/`,
      getById: (id: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${id}/`,
      update: (id: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${id}/`,
      publish: (id: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${id}/publish/`,
    },

    // Ad Formats
    adFormats: {
      create: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/ad-formats/`,
      list: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/fetch/ad-formats/`,
      update: (managementId: string, formatId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/ad-formats/${formatId}/`,
      delete: (managementId: string, formatId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/ad-formats/${formatId}/`,
    },

    // Routes
    routes: {
      create: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/route-details/`,
      list: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/route-details/`,
      update: (managementId: string, routeId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/route-details/${routeId}/`,
      delete: (managementId: string, routeId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/route-details/${routeId}/`,
    },

    // Operating Schedule
    schedule: {
      create: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/operating-schedule/`,
      get: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/fetch/operating-schedule/`,
      update: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/operating-schedule/`,
    },

    // Preview
    preview: (managementId: string) => `${API_BASE_URL}/api/transit-mode/transit-management/${managementId}/fetch/preview/`,
  },

  // ============================================
  // LOCATION ENDPOINTS (Shared across modules)
  // ============================================
  locations: {
    cities: `${API_BASE_URL}/api/hoarding/city-list/`,
    states: `${API_BASE_URL}/api/hoarding/state-list/`,
    languages: `${API_BASE_URL}/api/hoarding/language-list/`,
  },

  // ============================================
  // SUBSCRPTION MODEL ENDPOINTS
  // ============================================
  subscriptionPlan: {
    getAll: `${API_BASE_URL}/api/subscriptions/plans/`,
    getPlanById: (id: string) => `${API_BASE_URL}/api/subscriptions/plans/${id}/`,
    subscribe: `${API_BASE_URL}/api/subscriptions/subscribe/`,
  },

   // ============================================
  // PRODUCER ENDPOINTS
  // ============================================
  producerPlan: {
    getAll: `${API_BASE_URL}/api/subscriptions/plans/`,
    producerSubscribe: `${API_BASE_URL}/api/subscriptions/producer-plan/`,
    verifyPayment: `${API_BASE_URL}/api/subscriptions/verify-purchase/`,
    saveBillingAddress: `${API_BASE_URL}/api/subscriptions/billing-address/`,
  },
};

// ============================================
// TOKEN MANAGEMENT (NextAuth Integration)
// ============================================

/**
 * Generic API request helper using the centralized apiClient
 */
export async function apiRequest<T>(
  url: string,
  options: any = {}
): Promise<T> {
  const method = (options.method || 'GET').toLowerCase();
  
  try {
    console.log('📡 API Request (apiClient):', method.toUpperCase(), url);
    
    // apiClient already handles token injection and data unwrapping via interceptors
    const data = await apiClient({
      url,
      method,
      headers: options.headers,
      data: options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : undefined,
      ...options,
    });
    
    return data as T;
  } catch (error: any) {
    if (error.response) {
      const response = error.response;
      const errorData = response.data || {};

      console.error('❌ API Error Response:', {
        status: response.status,
        url: url,
        errorData
      });

      if (response.status === 401) {
        clearAuthData();
        throw new Error('Session expired. Please login again.');
      }

      const msg = errorData.message || errorData.error || errorData.detail || 'Request failed';
      throw new Error(msg);
    }
    throw error;
  }
}

// ============================================
// COMPARE MEDIA API (Newspaper)
// ============================================

export interface CompareMediaParams {
  print_media: string[];
  ad_format?: string;
  position?: string;
  days?: string;
}

export interface ComparedNewspaper {
  id: string;
  name: string;
  tagline?: string;
  circulation?: string;
  readership?: string;
  language?: string;
  location?: string;
  image?: string;
  base_price?: number;
  compared_price: number;
  format_details?: {
    name: string;
    price: number;
    dimensions?: string;
  };
  position_details?: {
    name: string;
    multiplier: number;
  };
  day_details?: {
    day: string;
    multiplier: number;
  };
}

export interface CompareMediaResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    newspapers: ComparedNewspaper[];
    filters_applied: {
      ad_format?: string;
      position?: string;
      day?: string;
    };
  };
}

export async function compareMedia(params: CompareMediaParams): Promise<CompareMediaResponse> {
  try {
    if (!params.print_media || params.print_media.length < 2) {
      throw new Error('At least 2 newspapers are required for comparison');
    }

    const queryParams: Record<string, string | string[]> = {
      print_media: params.print_media
    };
    if (params.ad_format) queryParams.ad_format = params.ad_format;
    if (params.position)  queryParams.position = params.position;
    if (params.days)      queryParams.days = params.days;

    return await apiClient.get(`${API_ENDPOINTS.compareMedia.compare}`, {
      params: queryParams,
    });

  } catch (error: any) {
    console.error('❌ Error comparing media:', error);
    if (error.response) {
      throw new Error(error.response.data?.message || 'Compare media failed');
    }
    throw error;
  }
}
