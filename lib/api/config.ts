const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

export const API_ENDPOINTS = {
  adCategory: {
    getAll: `${API_BASE_URL}/newspaper/ad-category/`,
  },
  adDay: {
    getAll: `${API_BASE_URL}/newspaper/ad-day/`,
    create: `${API_BASE_URL}/newspaper/ad-day/`,
    getById: (id: string | number) => `${API_BASE_URL}/newspaper/ad-day/${id}/`,
    update: (id: string | number) => `${API_BASE_URL}/newspaper/ad-day/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/newspaper/ad-day/${id}/`,
  },
  adDimension: {
    getAll: `${API_BASE_URL}/newspaper/ad-dimension/`,
    create: `${API_BASE_URL}/newspaper/ad-dimension/`,
    getById: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-dimension/${id}/`,
    update: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-dimension/${id}/`,
    delete: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-dimension/${id}/`,
  },
  adFormat: {
    getAll: `${API_BASE_URL}/newspaper/ad-format/`,
    create: `${API_BASE_URL}/newspaper/ad-format/`,
    getById: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-format/${id}/`,
    update: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-format/${id}/`,
    delete: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-format/${id}/`,
  },
  adPosition: {
    getAll: `${API_BASE_URL}/newspaper/ad-position/`,
    create: `${API_BASE_URL}/newspaper/ad-position/`,
    getById: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-position/${id}/`,
    update: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-position/${id}/`,
    delete: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-position/${id}/`,
  },
  adSpecialDay: {
    getAll: `${API_BASE_URL}/newspaper/ad-special-day/`,
    create: `${API_BASE_URL}/newspaper/ad-special-day/`,
    getById: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-special-day/${id}/`,
    update: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-special-day/${id}/`,
    delete: (id: string | number) =>
      `${API_BASE_URL}/newspaper/ad-special-day/${id}/`,
  },
  adPurchase: {
    getAll: `${API_BASE_URL}/newspaper/ad-purchase/`,
  },
  compareMedia: {
    get: `${API_BASE_URL}/newspaper/compare-media/`,
  },
  livePreview: {
    getFields: `${API_BASE_URL}/newspaper/live-preview-fields/`,
    get: `${API_BASE_URL}/newspaper/live-preview/`,
  },
  newsAgency: {
    getListing: `${API_BASE_URL}/newspaper/newsagency-listing/`,
    getDetails: (id: string | number) =>
      `${API_BASE_URL}/newspaper/newsagency-details/${id}/`,
  },
  cart: {
    // ✅ CORRECTED: Using /cart/producer/cart/ instead of /purchase-ad/cart/
    getAll: `${API_BASE_URL}/cart/producer/cart/`,
    create: `${API_BASE_URL}/cart/producer/cart/`,
    getById: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
    update: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/cart/producer/cart/${id}/`,
  },
  auth: {
    googleLogin: `${API_BASE_URL}/auth/google_login/`,
  },
};

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  // TODO: Remove hardcoded token once onboarding screen is ready
  const hardcodedToken =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMzQ3MzUyLCJpYXQiOjE3NjQ1NzEzNTIsImp0aSI6IjQ2YmFiYzlkZWQ3MTRhMzRhMTIyMzk2NzM4OWU3MGY1IiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.8d_w1uaITczjdwwHkrdYZQyAT-uSQWfABltXC_8aW8s";

  const token =
    hardcodedToken ||
    (typeof window !== "undefined" ? localStorage.getItem("authToken") : null);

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