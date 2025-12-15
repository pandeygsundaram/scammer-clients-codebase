// lib/api/radioAdFormat.ts

import { 
  AdFormat, 
  CreateAdFormatPayload, 
  AdFormatResponse,
  AdFormatsListResponse 
} from '@/types/radio';
import { API_ENDPOINTS, getAuthToken } from './config';

export const radioAdFormatAPI = {
  // Create new ad format
  create: async (payload: CreateAdFormatPayload): Promise<AdFormatResponse> => {
    const token = getAuthToken();
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.create, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      console.error('Create error:', error);
      throw new Error(error.message || 'Failed to create ad format');
    }

    return response.json();
  },

  // Get all ad formats
  getAll: async (): Promise<AdFormatsListResponse> => {
    const token = getAuthToken();
    
    console.log('🔍 Fetching ad formats from:', API_ENDPOINTS.radio.adFormat.getAll);
    console.log('🔑 Using token:', token ? 'Token present' : 'No token');
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.getAll, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });

    console.log('📡 Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error response:', errorText);
      throw new Error(`Failed to fetch ad formats: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Ad formats loaded:', data);
    return data;
  },

  // Get single ad format by ID
  getById: async (id: string): Promise<AdFormatResponse> => {
    const token = getAuthToken();
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.getById(id), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Failed to fetch ad format');
    }

    return response.json();
  },

  // Update ad format
  update: async (id: string, payload: Partial<CreateAdFormatPayload>): Promise<AdFormatResponse> => {
    const token = getAuthToken();
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.update(id), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      console.error('Update error:', error);
      throw new Error(error.message || 'Failed to update ad format');
    }

    return response.json();
  },

  // Delete ad format
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    const token = getAuthToken();
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.delete(id), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Failed to delete ad format');
    }

    return response.json();
  },
};