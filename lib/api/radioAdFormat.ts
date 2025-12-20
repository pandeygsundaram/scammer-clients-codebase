// lib/api/radioAdFormat.ts

import { 
  CreateAdFormatPayload, 
  AdFormatResponse,
  AdFormatsListResponse 
} from '@/types/radio';
import { API_ENDPOINTS, getAuthToken } from './config';

export const radioAdFormatAPI = {
  // Create new ad format
  create: async (payload: CreateAdFormatPayload): Promise<AdFormatResponse> => {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }
    
    console.log('🔧 Creating ad format:', payload);
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.create, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log('📡 Response status:', response.status);
    console.log('📡 Response body:', responseText);

    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch {
        errorData = { message: responseText || 'Request failed' };
      }
      
      console.error('❌ Create ad format error:', errorData);
      throw new Error(errorData.message || `Failed to create ad format: HTTP ${response.status}`);
    }

    return JSON.parse(responseText);
  },

  // Get all ad formats
  getAll: async (): Promise<AdFormatsListResponse> => {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }
    
    console.log('🔍 Fetching ad formats from:', API_ENDPOINTS.radio.adFormat.getAll);
    console.log('🔑 Using token:', token ? 'Token present' : 'No token');
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.getAll, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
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
    
    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.getById(id), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Get ad format error:', errorText);
      throw new Error(`Failed to fetch ad format: HTTP ${response.status}`);
    }

    return response.json();
  },

  // Update ad format
  update: async (id: string, payload: Partial<CreateAdFormatPayload>): Promise<AdFormatResponse> => {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }
    
    console.log('🔧 Updating ad format:', id, payload);
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.update(id), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log('📡 Update response status:', response.status);
    console.log('📡 Update response body:', responseText);

    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch {
        errorData = { message: responseText || 'Request failed' };
      }
      
      console.error('❌ Update ad format error:', errorData);
      throw new Error(errorData.message || `Failed to update ad format: HTTP ${response.status}`);
    }

    return JSON.parse(responseText);
  },

  // Delete ad format
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Not authenticated. Please login first.');
    }
    
    console.log('🗑️ Deleting ad format:', id);
    
    const response = await fetch(API_ENDPOINTS.radio.adFormat.delete(id), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📡 Delete response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete ad format error:', errorText);
      throw new Error(`Failed to delete ad format: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Ad format deleted successfully' };
    }

    return response.json();
  },
};  