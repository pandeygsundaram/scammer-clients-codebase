// lib/api/config.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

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
    adFormat: {
      getAll: `${API_BASE_URL}/broadcast-media/ad-format/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/ad-format/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/ad-format/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/ad-format/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/ad-format/${id}/`,
    },
    timeSlots: {
      getAll: `${API_BASE_URL}/broadcast-media/ad-time-slot/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/ad-time-slot/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/ad-time-slot/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/ad-time-slot/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/ad-time-slot/${id}/`,
    },
    days: {
      getAll: `${API_BASE_URL}/broadcast-media/ad-day/`,
      getById: (id: string) => `${API_BASE_URL}/broadcast-media/ad-day/${id}/`,
      create: `${API_BASE_URL}/broadcast-media/ad-day/`,
      update: (id: string) => `${API_BASE_URL}/broadcast-media/ad-day/${id}/`,
      delete: (id: string) => `${API_BASE_URL}/broadcast-media/ad-day/${id}/`,
    },
    livePreview: {
      getField: `${API_BASE_URL}/broadcast-media/live-preview-field/`,
      calculate: `${API_BASE_URL}/broadcast-media/live-preview/`,
    },
  },
};

// Helper function to get token from localStorage
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  
  // First try to get from localStorage
  const token = localStorage.getItem('cineartery_auth_token');
  
  // Fallback to hardcoded token if needed (for development)
  if (!token) {
    console.warn('⚠️ No auth token found in localStorage, using fallback token');
    return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMzQ3MzUyLCJpYXQiOjE3NjQ1NzEzNTIsImp0aSI6IjQ2YmFiYzlkZWQ3MTRhMzRhMTIyMzk2NzM4OWU3MGY1IiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.8d_w1uaITczjdwwHkrdYZQyAT-uSQWfABltXC_8aW8s";
  }
  
  return token;
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Request failed" }));
    throw new Error(
      error.message || `HTTP ${response.status}: ${response.statusText}`
    );
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json();
}

// ============================================
// COMPARE MEDIA API
// ============================================

export interface CompareMediaParams {
  print_media: string[];  // Array of newspaper IDs (UUIDs)
  ad_format?: string;     // Optional: format name like "Full Page", "Half Page"
  position?: string;      // Optional: position name like "Main", "Front Page"
  days?: string;          // Optional: day like "mon", "tue", "wed", etc.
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
  compared_price: number;  // Price with selected format/position/day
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

/**
 * Compare multiple newspapers with optional filters
 * 
 * @example
 * // Compare 2 newspapers with Full Page format on Main position for Monday
 * const result = await compareMedia({
 *   print_media: ['uuid1', 'uuid2'],
 *   ad_format: 'Full Page',
 *   position: 'Main',
 *   days: 'mon'
 * });
 */
export async function compareMedia(params: CompareMediaParams): Promise<CompareMediaResponse> {
  try {
    const token = getAuthToken();
    
    // Validate that we have at least 2 newspapers to compare
    if (!params.print_media || params.print_media.length < 2) {
      throw new Error('At least 2 newspapers are required for comparison');
    }
    
    // Build query string
    const queryParams = new URLSearchParams();
    
    // Add each newspaper ID as separate print_media param
    params.print_media.forEach(id => {
      queryParams.append('print_media', id);
    });
    
    // Add optional filters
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