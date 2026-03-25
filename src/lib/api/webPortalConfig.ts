// lib/api/webPortalConfig.ts - API CONFIGURATION

import { getAuthToken } from './config';

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

export const WEB_PORTAL_ENDPOINTS = {
  contentRequirements: {
    base: `${API_BASE_URL}/api/web-portals/content-requirements/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/content-requirements/${id}/`,
  },
  adType: {
    base: `${API_BASE_URL}/api/web-portals/ad-type/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/ad-type/${id}/`,
  },
  adPrice: {
    base: `${API_BASE_URL}/api/web-portals/ad-price/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/ad-price/${id}/`,
  },
  premiumAdOn: {
    base: `${API_BASE_URL}/api/web-portals/premium-ad-on/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/premium-ad-on/${id}/`,
  },
  contentPriority: {
    base: `${API_BASE_URL}/api/web-portals/content-priority/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/content-priority/${id}/`,
  },
  targeting: {
    base: `${API_BASE_URL}/api/web-portals/targeting/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/targeting/${id}/`,
  },
  campaignDuration: {
    base: `${API_BASE_URL}/api/web-portals/campaign-duration/`,
    byId: (id: string) => `${API_BASE_URL}/api/web-portals/campaign-duration/${id}/`,
  },
};

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = await getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token available');
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });

  return response;
}