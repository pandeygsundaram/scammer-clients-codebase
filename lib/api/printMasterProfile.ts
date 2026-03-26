// lib/api/printMasterProfile.ts

import { API_BASE_URL as CONFIG_API_BASE_URL } from './config';

const API_BASE_URL = CONFIG_API_BASE_URL || process.env.NEXT_PUBLIC_DJANGO_BASE_URL || '';

export interface PrintMasterCity {
  id: string;
  name: string;
}

export interface PrintMasterProfile {
  id: string;
  name: string;
  city: PrintMasterCity | null;
  image: string | null;
  campaign_tax: number;
  is_active: boolean;
}

export interface PrintMasterProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: PrintMasterProfile;
}

export interface PrintMasterProfilePayload {
  name?: string;
  city?: string;           // city UUID
  image?: File | string;
  campaign_tax?: number;
  is_active?: boolean;
}

const getToken = (): string => {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('cineartery_auth_token') ?? '';
};

export const printMasterProfileAPI = {
  getProfile: async (): Promise<PrintMasterProfile | null> => {
    try {
      const token = getToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(`${API_BASE_URL}/api/print-master/agency-profile/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 404 || response.status === 400) return null;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const result: PrintMasterProfileResponse = await response.json();

      if (result.data?.id) return result.data;
      return null;
    } catch (error) {
      console.error('❌ Error fetching print master profile:', error);
      return null;
    }
  },
getCities: async (): Promise<PrintMasterCity[]> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/api/hoarding/city-list/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    // Handle all common Django REST response shapes
    return data?.data?.results ?? data?.data ?? data?.results ?? data ?? [];
  } catch (error) {
    console.error('❌ Error fetching print master cities:', error);
    return [];
  }
},
  saveProfile: async (payload: PrintMasterProfilePayload): Promise<PrintMasterProfile> => {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const formData = new FormData();

    if (payload.name)         formData.append('name', payload.name);
    if (payload.city)         formData.append('city', payload.city);
    if (payload.campaign_tax !== undefined)
                              formData.append('campaign_tax', String(payload.campaign_tax));
    formData.append('is_active', String(payload.is_active ?? true));

    if (payload.image instanceof File) {
      formData.append('image', payload.image);
    }

    const response = await fetch(`${API_BASE_URL}/api/print-master/agency-profile/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(err || `HTTP ${response.status}`);
    }

    const result: PrintMasterProfileResponse = await response.json();
    if (result.data) return result.data;
    throw new Error('No data in response');
  },
};