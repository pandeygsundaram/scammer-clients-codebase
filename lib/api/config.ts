  // lib/api/config.ts

  const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "https://django-backend-to6oqnny4a-el.a.run.app";

  // Development fallback token from environment variable
  const DEV_FALLBACK_TOKEN = process.env.NEXT_PUBLIC_DEV_FALLBACK_TOKEN || null;

  export const API_ENDPOINTS = {
    // Auth endpoints
    auth: {
      sendOTP: `${API_BASE_URL}/api/users/login/`,
      verifyOTP: `${API_BASE_URL}/api/users/verify_login_otp/`,
    },

    // Newspaper endpoints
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
      getFields: `${API_BASE_URL}/api/newspaper/live-preview/fields/`,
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
  };

  // ============================================
  // TOKEN MANAGEMENT
  // ============================================

  /**
   * Get authentication token from localStorage
   * Falls back to dev token from env if no token found
   */
  export function getAuthToken(): string | null {
    if (typeof window === 'undefined') {
      return DEV_FALLBACK_TOKEN;
    }
    
    const token = localStorage.getItem('cineartery_auth_token');
    
    if (!token) {
      if (DEV_FALLBACK_TOKEN) {
        console.warn('⚠️ No auth token found. Using development fallback token from env.');
        return DEV_FALLBACK_TOKEN;
      }
      console.warn('⚠️ No auth token found. User needs to login.');
      return null;
    }
    
    return token;
  }

  /**
   * Set authentication token in localStorage
   */
  export function setAuthToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('cineartery_auth_token', token);
    console.log('✅ Auth token saved to localStorage');
  }

  /**
   * Get refresh token from localStorage
   */
  export function getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('cineartery_refresh_token');
  }

  /**
   * Set refresh token in localStorage
   */
  export function setRefreshToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('cineartery_refresh_token', token);
    console.log('✅ Refresh token saved to localStorage');
  }

  /**
   * Save user profile data
   */
  export function setUserProfile(profile: Record<string, unknown>): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('cineartery_user_profile', JSON.stringify(profile));
    console.log('✅ User profile saved to localStorage');
  }

  /**
   * Get user profile data
   */
  export function getUserProfile(): Record<string, unknown> | null {
    if (typeof window === 'undefined') return null;
    
    const profile = localStorage.getItem('cineartery_user_profile');
    if (!profile) {
      // Return fallback profile when using dev token
      if (DEV_FALLBACK_TOKEN && !localStorage.getItem('cineartery_auth_token')) {
        return {
          id: '183af468-9642-4670-b212-27327f63a3ba',
          username: '9813571154',
          mobile: '9813571154',
          full_name: 'Dev User',
          first_name: 'Dev',
          last_name: 'User',
          user_type: 'Admin',
          is_active: true,
        };
      }
      return null;
    }
    
    try {
      return JSON.parse(profile);
    } catch {
      return null;
    }
  }

  /**
   * Clear all auth data (logout)
   */
  export function clearAuthData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('cineartery_auth_token');
    localStorage.removeItem('cineartery_refresh_token');
    localStorage.removeItem('cineartery_user_profile');
    console.log('✅ Auth data cleared from localStorage');
  }

  /**
   * Check if user is authenticated
   */
  export function isAuthenticated(): boolean {
    return !!getAuthToken();
  }

  // Generic API request helper with improved error handling
  export async function apiRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = getAuthToken();

    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    };

    console.log('🌐 API Request:', {
      url,
      method: options.method || 'GET',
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

        // Handle 401 - token expired (only redirect if not using dev token)
        if (response.status === 401) {
          const usingDevToken = !localStorage.getItem('cineartery_auth_token') && DEV_FALLBACK_TOKEN;
          if (!usingDevToken) {
            clearAuthData();
            if (typeof window !== 'undefined') {
              window.location.href = '/auth/login';
            }
          }
          throw new Error('Session expired. Please login again.');
        }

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
      const token = getAuthToken();
      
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