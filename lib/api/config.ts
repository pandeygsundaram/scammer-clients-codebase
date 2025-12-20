// lib/api/config.ts

import { auth } from "@/auth";
import type { Session } from "next-auth";
import { redirect } from "next/navigation";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

interface ExtendedSession extends Session {
  accessToken?: string;
}

export const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    sendOTP: `${API_BASE_URL}/users/login/`,
    verifyOTP: `${API_BASE_URL}/users/verify_login_otp/`,
  },

  // Newspaper endpoints
  newsAgency: {
    getListing: `${API_BASE_URL}/newspaper/newsagency-listing/`,  
    getDetails: (id: string | number) => `${API_BASE_URL}/newspaper/newsagency-details/${id}/`,
  },

  // Compare Media endpoints
  compareMedia: {
    compare: `${API_BASE_URL}/newspaper/compare-media/`,
  },

  // Live Preview endpoints
  livePreview: {
    getFields: `${API_BASE_URL}/newspaper/live-preview/fields/`,
    get: `${API_BASE_URL}/newspaper/live-preview/`,
  },

  // Ad Format endpoints
  adFormat: {
    getAll: `${API_BASE_URL}/newspaper/ad-format/`,  
    getById: (id: string | number) => `${API_BASE_URL}/newspaper/ad-format/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-format/`,
    update: (id: string | number) => `${API_BASE_URL}/newspaper/ad-format/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/newspaper/ad-format/${id}/`,
  },

  // Ad Position endpoints
  adPosition: {
    getAll: `${API_BASE_URL}/newspaper/ad-position/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-position/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-position/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-position/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-position/${id}/`,
  },

  // Ad Category endpoints
  adCategory: {
    getAll: `${API_BASE_URL}/newspaper/ad-categories/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-categories/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-categories/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-categories/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-categories/${id}/`,
  },

  // Ad Day endpoints
  adDay: {
    getAll: `${API_BASE_URL}/newspaper/ad-day/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-day/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-day/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-day/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-day/${id}/`,
  },

  // Ad Special Day endpoints
  adSpecialDay: {
    getAll: `${API_BASE_URL}/newspaper/ad-special-day/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-special-day/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-special-day/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-special-day/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-special-day/${id}/`,
  },

  // Cart endpoints
  cart: {
    getAll: `${API_BASE_URL}/cart/producer/cart/`,
    getById: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
    create: `${API_BASE_URL}/cart/producer/cart/`,
    update: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
  },

  // ============================================
  // RADIO/BROADCAST MEDIA ENDPOINTS
  // ============================================
  radio: {
    // Radio Listing & Details
    listing: `${API_BASE_URL}/broadcast-media/producer/listing/`,
    details: (id: string) => `${API_BASE_URL}/broadcast-media/producer/details/${id}/`,
    
    // Radio Compare
    compare: `${API_BASE_URL}/broadcast-media/producer/compare/`,
    
    // Fields List - ADDED THIS
    fieldsList: `${API_BASE_URL}/broadcast-media/producer/fields/`,
    
    // Ad Format endpoints
    adFormat: {
      getAll: `${API_BASE_URL}/broadcast-media/ad-format/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/ad-format/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/ad-format/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/ad-format/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/ad-format/${id}/`,
    },
    
    // Time Slots endpoints
    timeSlots: {
      getAll: `${API_BASE_URL}/broadcast-media/ad-time-slot/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/ad-time-slot/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/ad-time-slot/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/ad-time-slot/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/ad-time-slot/${id}/`,
    },
    
    // Day Wise Rates endpoints
    dayWiseRates: {
      getAll: `${API_BASE_URL}/broadcast-media/day-wise-rate/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/day-wise-rate/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/day-wise-rate/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/day-wise-rate/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/day-wise-rate/${id}/`,
    },
    
    // Days endpoints
    days: {
      getAll: `${API_BASE_URL}/broadcast-media/ad-day/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/ad-day/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/ad-day/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/ad-day/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/ad-day/${id}/`,
    },
    
    // Live Preview endpoints
    livePreview: {
      getField: `${API_BASE_URL}/broadcast-media/live-preview-field/`,
      calculate: `${API_BASE_URL}/broadcast-media/live-preview/`,
    },
  },
};

// Helper function to get token - works in both server and client contexts
export async function getAuthToken(): Promise<string | null> {
  // Check if auth is disabled (for development/testing)
  const IS_AUTH_DISABLED = process.env.NEXT_PUBLIC_DISABLE_AUTH === 'true';
  if (IS_AUTH_DISABLED) {
    console.log('🔓 Authentication is DISABLED - Using mock token for testing');
    return 'mock-token-for-testing';
  }

  // Server-side: use NextAuth session
  if (typeof window === 'undefined') {
    try {
      const session = await auth();
      const token = (session as ExtendedSession)?.accessToken;
      console.log('Token:', token);
      if (!token) {
        console.warn('No access token found in server session');
        return null;
      }
      
      return token;
    } catch (error) {
      console.error('Error getting auth token from server session:', error);
      return null;
    }
  }

  // Client-side: get token from localStorage
  try {
    const AUTH_TOKEN_KEY = 'cineartery_auth_token';
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    
    if (!token) {
      console.warn('No auth token found in localStorage. User may need to log in.');
      return null;
    }
    
    return token;
  } catch (error) {
    console.error('Error getting auth token from localStorage:', error);
    return null;
  }
}

// Generic API request helper with improved error handling
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  console.log('🌐 API Request:', {
    url,
    method: options.method || 'GET',
    headers: {
      ...headers,
      Authorization: token ? `Bearer ${token}` : undefined
    },
    body: options.body ? JSON.parse(options.body as string) : undefined
  });

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    console.log('📡 API Response:', {
      url,
      status: response.status,
      statusText: response.statusText,
      ok: response.ok
    });

    if (!response.ok) {
      let errorData;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        errorData = await response.json();
      } else {
        const textError = await response.text();
        errorData = { message: textError || "Request failed" };
      }

      console.error('❌ API Error Details:', {
        url,
        status: response.status,
        statusText: response.statusText,
        errorData
      });

      // Create detailed error message
      const errorMessage = errorData.message 
        || errorData.error 
        || errorData.detail
        || (typeof errorData === 'string' ? errorData : null)
        || `HTTP ${response.status}: ${response.statusText}`;

      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return null as T;
    }

    const data = await response.json();
    console.log('✅ API Success:', { url, data });
    return data;

  } catch (error) {
    console.error('💥 API Request Failed:', {
      url,
      error: error instanceof Error ? error.message : error
    });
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
    const token = await getAuthToken();
    
    if (!params.print_media || params.print_media.length < 2) {
      throw new Error('At least 2 newspapers are required for comparison');
    }
    
    const queryParams = new URLSearchParams();
    
    params.print_media.forEach(id => {
      queryParams.append('print_media', id);
    });
    
    if (params.ad_format) {
      queryParams.append('ad_format', params.ad_format);
    }
    
    if (params.position) {
      queryParams.append('position', params.position);
    }
    
    if (params.days) {
      queryParams.append('days', params.days);
    }
    
    const url = `${API_ENDPOINTS.compareMedia.compare}?${queryParams.toString()}`;
    console.log('🔍 Compare media URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Compare media error:', errorData);
      throw new Error(
        errorData.message || `Compare media failed: HTTP ${response.status}`
      );
    }
    
    const data: CompareMediaResponse = await response.json();
    console.log('✅ Compare media response:', data);
    
    return data;
    
  } catch (error) {
    console.error('❌ Error comparing media:', error);
    throw error;
  }
}