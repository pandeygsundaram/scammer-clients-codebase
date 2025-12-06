const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

export const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    sendOTP: `${API_BASE_URL}/users/login/`,
    verifyOTP: `${API_BASE_URL}/users/verify_login_otp/`,
  },

  // Newspaper endpoints
  newsAgency: {
    getListing: `${API_BASE_URL}/newspaper/newsagency-details/`,
    getDetails: (id: string | number) => `${API_BASE_URL}/newspaper/newsagency-details/${id}/`,
  },

  // Ad Format endpoints
  adFormat: {
    getAll: `${API_BASE_URL}/newspaper/ad-formats/`,
    getById: (id: string | number) => `${API_BASE_URL}/newspaper/ad-formats/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-formats/`,
    update: (id: string | number) => `${API_BASE_URL}/newspaper/ad-formats/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/newspaper/ad-formats/${id}/`,
  },

  // Ad Position endpoints
  adPosition: {
    getAll: `${API_BASE_URL}/newspaper/ad-positions/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-positions/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-positions/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-positions/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-positions/${id}/`,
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
    getAll: `${API_BASE_URL}/newspaper/ad-days/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-days/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-days/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-days/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-days/${id}/`,
  },

  // Ad Special Day endpoints
  adSpecialDay: {
    getAll: `${API_BASE_URL}/newspaper/ad-special-days/`,
    getById: (id: string) => `${API_BASE_URL}/newspaper/ad-special-days/${id}/`,
    create: `${API_BASE_URL}/newspaper/ad-special-days/`,
    update: (id: string) => `${API_BASE_URL}/newspaper/ad-special-days/${id}/`,
    delete: (id: string) => `${API_BASE_URL}/newspaper/ad-special-days/${id}/`,
  },

  // Cart endpoints
  cart: {
    getAll: `${API_BASE_URL}/cart/producer/cart/`,
    getById: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
    create: `${API_BASE_URL}/cart/producer/cart/`,
    update: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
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