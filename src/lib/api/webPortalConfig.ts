// lib/api/webPortalConfig.ts - API CONFIGURATION



export const WEB_PORTAL_ENDPOINTS = {
  contentRequirements: {
    base: '/api/web-portals/content-requirements/',
    byId: (id: string) => `/api/web-portals/content-requirements/${id}/`,
  },
  adType: {
    base: '/api/web-portals/ad-type/',
    byId: (id: string) => `/api/web-portals/ad-type/${id}/`,
  },
  adPrice: {
    base: '/api/web-portals/ad-price/',
    byId: (id: string) => `/api/web-portals/ad-price/${id}/`,
  },
  premiumAdOn: {
    base: '/api/web-portals/premium-ad-on/',
    byId: (id: string) => `/api/web-portals/premium-ad-on/${id}/`,
  },
  contentPriority: {
    base: '/api/web-portals/content-priority/',
    byId: (id: string) => `/api/web-portals/content-priority/${id}/`,
  },
  targeting: {
    base: '/api/web-portals/targeting/',
    byId: (id: string) => `/api/web-portals/targeting/${id}/`,
  },
  campaignDuration: {
    base: '/api/web-portals/campaign-duration/',
    byId: (id: string) => `/api/web-portals/campaign-duration/${id}/`,
  },
};

import apiClient from "@/lib/api-client";

export async function fetchWithAuth(url: string, options: any = {}) {
  const { method = 'GET', body, headers, params } = options;
  
  const response = await apiClient({
    method,
    url,
    data: body ? JSON.parse(body) : undefined,
    headers,
    params,
  });

  // Return a fetch-compatible response object to avoid breaking existing code
  return {
    ok: true,
    status: response.status,
    json: async () => response.data,
    text: async () => JSON.stringify(response.data),
  };
}
