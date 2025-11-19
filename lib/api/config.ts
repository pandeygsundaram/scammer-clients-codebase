const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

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
  compareMedia: {
    get: `${API_BASE_URL}/newspaper/compare-media/`,
  },
  livePreview: {
    getFields: `${API_BASE_URL}/newspaper/live-preview-fields/`,
    get: `${API_BASE_URL}/newspaper/live-preview/`,
  },
  newsAgency: {
    getDetails: (id: string | number) =>
      `${API_BASE_URL}/newspaper/newsagency-details/${id}/`,
    getListing: `${API_BASE_URL}/newspaper/newsagency-listing/`,
  },
  cart: {
    getAll: `${API_BASE_URL}/purchase-ad/cart/`,
    create: `${API_BASE_URL}/purchase-ad/cart/`,
    getById: (id: string | number) => `${API_BASE_URL}/purchase-ad/cart/${id}/`,
    update: (id: string | number) => `${API_BASE_URL}/purchase-ad/cart/${id}/`,
    delete: (id: string | number) => `${API_BASE_URL}/purchase-ad/cart/${id}/`,
  },
  auth: {
    googleLogin: `${API_BASE_URL}/auth/google_login/`,
  },
};

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  // Hardcoded token
  const hardcodedToken =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcxMjE3NDAxLCJpYXQiOjE3NjM0NDE0MDEsImp0aSI6IjE1MjZmY2M5NjljODQ0ZDlhN2RjYTY3MmJhYjA0NDcwIiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.RHyeYMV4LKQb_1nzYWW8oGYxGC-4Olgt9kqp9BOjVBw";

  const token = hardcodedToken;

  // Only send Content-Type for POST, PUT, PATCH (JSON)
  const isJson =
    options.method &&
    ["POST", "PUT", "PATCH"].includes(options.method.toUpperCase());

  const headers: HeadersInit = {
    ...(isJson ? { "Content-Type": "application/json" } : {}),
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
