// lib/api/config.ts - COMPLETE UPDATED VERSION WITH AGENCY PROFILE

import { verify } from "crypto";
import { subscribe } from "diagnostics_channel";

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
 * Get authentication token from NextAuth session
 * This fetches the token from the server-side session via API endpoint
 */
export async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    // Fetch token from NextAuth API endpoint
    const response = await fetch('/api/auth/get-token', {
      method: 'GET',
      credentials: 'include', // Include session cookie
      cache: 'no-store', // Don't cache token requests
    });

    if (!response.ok) {
      if (response.status === 401) {
        console.warn('⚠️ Not authenticated. Redirecting to login...');
        // Check if already on auth page to prevent redirect loop
        const currentPath = window.location.pathname;
        const isAuthPage = currentPath.startsWith('/auth/') || currentPath === '/auth';

        if (!isAuthPage) {
          window.location.href = '/auth/login';
        }
      }
      return null;
    }

    const data = await response.json();

    if (data.token) {
      console.log('✅ Auth token retrieved from session');
      return data.token;
    }

    return null;
  } catch (error) {
    console.error('❌ Error fetching auth token:', error);
    return null;
  }
}

/**
 * Get authentication token without redirecting
 * Useful for checking auth status without forcing redirect
 */
export async function getAuthTokenSilent(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  try {
    const response = await fetch('/api/auth/get-token', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data.token || null;
  } catch {
    return null;
  }
}

/**
 * Set authentication token (legacy - not needed with NextAuth)
 * Kept for backward compatibility but not used in new flow
 * @deprecated Use NextAuth session instead
 */
export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cineartery_auth_token', token);
  console.log('✅ Auth token set successfully (legacy method)');
}

/**
 * Get refresh token (legacy - not needed with NextAuth)
 * @deprecated Use NextAuth session instead
 */
export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('cineartery_refresh_token');
}
export function getAuthHeaderValue(token: string): string {
  return `Token ${token}`; // <-- switch here if needed
}
/**
 * Set refresh token (legacy - not needed with NextAuth)
 * @deprecated Use NextAuth session instead
 */
export function setRefreshToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cineartery_refresh_token', token);
}

/**
 * Save user profile data (legacy - not needed with NextAuth)
 * @deprecated Use NextAuth session instead
 */
export function setUserProfile(profile: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cineartery_user_profile', JSON.stringify(profile));
}

/**
 * Get user profile data (legacy - not needed with NextAuth)
 * @deprecated Use NextAuth session instead
 */
export function getUserProfile(): Record<string, unknown> | null {
  if (typeof window === 'undefined') return null;

  const profile = localStorage.getItem('cineartery_user_profile');
  if (!profile) return null;

  try {
    return JSON.parse(profile);
  } catch {
    return null;
  }
}

/**
 * Clear all auth data (logout)
 * This will redirect to NextAuth signOut
 */
export function clearAuthData(): void {
  if (typeof window === 'undefined') return;

  // Clear legacy localStorage items
  localStorage.removeItem('cineartery_auth_token');
  localStorage.removeItem('cineartery_refresh_token');
  localStorage.removeItem('cineartery_user_profile');
  localStorage.removeItem('cineartery_user_data');

  // Clear sessionStorage items
  sessionStorage.removeItem('userAuthenticated');
  sessionStorage.removeItem('isNewUser');

  // Redirect to NextAuth signout
  window.location.href = '/api/auth/signout';

  console.log('🔒 Logging out via NextAuth...');
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAuthTokenSilent();
  return !!token;
}

// ============================================
// API REQUEST HELPER
// ============================================

/**
 * Generic API request helper with NextAuth integration
 */
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error('Not authenticated. Please login first.');
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  try {
    console.log('📡 API Request:', options.method || 'GET', url);

    // Log request body for POST/PATCH/PUT
    if (options.body && (options.method === 'POST' || options.method === 'PATCH' || options.method === 'PUT')) {
      console.log('📤 Request Body:', options.body);
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorData;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        errorData = await response.json();
      } else {
        const textError = await response.text();
        errorData = { message: textError || 'Request failed' };
      }

      // LOG THE FULL ERROR RESPONSE
      console.error('❌ API Error Response:', {
        status: response.status,
        statusText: response.statusText,
        errorData: errorData,
        url: url,
      });

      // Handle 401 Unauthorized
      if (response.status === 401) {
        console.error('🔒 Unauthorized - session expired');
        clearAuthData();
        throw new Error('Session expired. Please login again.');
      }

      // For 400 errors, parse and format validation errors
      if (response.status === 400 && errorData) {
        const validationErrors: string[] = [];

        // Handle different error formats
        if (errorData.errors && typeof errorData.errors === 'object') {
          // Django REST Framework style: { "errors": { "field": ["error1", "error2"] } }
          for (const [field, errors] of Object.entries(errorData.errors)) {
            if (Array.isArray(errors)) {
              validationErrors.push(`${field}: ${errors.join(', ')}`);
            } else if (typeof errors === 'string') {
              validationErrors.push(`${field}: ${errors}`);
            }
          }
        } else if (typeof errorData === 'object' && !errorData.message && !errorData.detail) {
          // Direct field errors: { "field": ["error1"] }
          for (const [field, errors] of Object.entries(errorData)) {
            if (field !== 'status' && field !== 'status_code') {
              if (Array.isArray(errors)) {
                validationErrors.push(`${field}: ${errors.join(', ')}`);
              } else if (typeof errors === 'string') {
                validationErrors.push(`${field}: ${errors}`);
              }
            }
          }
        }

        if (validationErrors.length > 0) {
          const errorMessage = `Validation Error: ${validationErrors.join('; ')}`;
          console.error('❌ Formatted Error:', errorMessage);
          throw new Error(errorMessage);
        }
      }

      const errorMessage = errorData.message
        || errorData.error
        || errorData.detail
        || (typeof errorData === 'string' ? errorData : null)
        || `HTTP ${response.status}: ${response.statusText}`;

      console.error('❌ API Error:', errorMessage);
      throw new Error(errorMessage);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      console.log('✅ API Success (No Content)');
      return null as T;
    }

    const data = await response.json();
    console.log('✅ API Success:', data);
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

    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }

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

    return data;

  } catch (error) {
    console.error('❌ Error comparing media:', error);
    throw error;
  }
}
