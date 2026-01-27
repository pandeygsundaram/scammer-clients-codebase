// lib/api/radioAdFormat.ts - COMPLETE FINAL VERSION

import { 
  CreateAdFormatPayload, 
  AdFormatResponse,
  AdFormatsListResponse 
} from '@/types/radio';
import { API_ENDPOINTS, getAuthToken } from './config';

export const radioAdFormatAPI = {
  // ============================================
  // CREATE AD FORMAT (with media_type in body)
  // ============================================
  create: async (payload: CreateAdFormatPayload): Promise<AdFormatResponse> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    console.log('🔧 ========== CREATE AD FORMAT ==========');
    console.log('🔧 Original payload:', payload);
    
    // ✅ REMOVE media field, ADD media_type to body
    const { media, ...payloadWithoutMedia } = payload;
    const finalPayload = {
      ...payloadWithoutMedia,
      media_type: 'radio', // ✅ Backend requires this in body
    };
    
    console.log('🔧 Final payload (without media, with media_type):', finalPayload);
    console.log('🔧 Removed media ID (for reference):', media);
    console.log('🔧 Backend will auto-associate media from: auth token + media_type in body');
    
    const url = `${API_ENDPOINTS.radio.adFormat.create}?media_type=radio`;
    console.log('📍 POST URL:', url);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(finalPayload), // ✅ Send with media_type, without media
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
      
      if (response.status === 401) {
        throw new Error('Authentication failed. Please log in again.');
      }
      
      if (errorData.errors?.media) {
        throw new Error(`Media validation failed: ${errorData.errors.media.join(', ')}`);
      }
      
      if (errorData.errors) {
        const errorMessages = Object.entries(errorData.errors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');
        throw new Error(`Validation Error: ${errorMessages}`);
      }
      
      throw new Error(errorData.message || `Failed to create ad format: HTTP ${response.status}`);
    }

    const result = JSON.parse(responseText);
    console.log('✅ Ad format created successfully:', result);
    
    // ✅ INSPECT what backend returned
    if (result.data) {
      console.log('📋 ========== BACKEND RESPONSE INSPECTION ==========');
      console.log('📋 Format ID:', result.data.id);
      console.log('📋 Format name:', result.data.name);
      console.log('📋 Has media field?', 'media' in result.data);
      console.log('📋 Media field value:', result.data.media);
      console.log('📋 Has media_type field?', 'media_type' in result.data);
      console.log('📋 Media_type field value:', result.data.media_type);
      console.log('📋 All fields in response:', Object.keys(result.data));
      console.log('📋 ===============================================');
      
      if (!result.data.media) {
        console.warn('⚠️ ========== WARNING ==========');
        console.warn('⚠️ Backend still did NOT include media field in response');
        console.warn('⚠️ This might cause GET requests to fail');
        console.warn('⚠️ ============================');
      } else {
        console.log('✅ SUCCESS! Backend returned format WITH media:', result.data.media);
      }
    }
    
    console.log('🔧 =======================================');
    return result;
  },

  // ============================================
  // GET ALL AD FORMATS
  // ============================================
  getAll: async (): Promise<AdFormatsListResponse> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    const url = `${API_ENDPOINTS.radio.adFormat.getAll}?media_type=radio`;
    console.log('🔍 Fetching ad formats from:', url);
    console.log('🔑 Using token:', token.substring(0, 20) + '...');
    
    const response = await fetch(url, {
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
    
    // ✅ Log count for debugging
    if (data.data) {
      if (Array.isArray(data.data)) {
        console.log('📊 Total formats returned:', data.data.length);
      } else if (data.data.results) {
        console.log('📊 Total formats returned:', data.data.results.length);
        console.log('📊 Total count from backend:', data.data.count);
      }
    }
    
    return data;
  },

  // ============================================
  // GET ALL UNFILTERED (for diagnostics)
  // ============================================
  getAllUnfiltered: async (): Promise<any> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    const url = `${API_ENDPOINTS.radio.adFormat.getAll}`;
    console.log('🔍 Fetching ad formats WITHOUT filter from:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📡 Response status (unfiltered):', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error response (unfiltered):', errorText);
      throw new Error(`Failed to fetch ad formats: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Ad formats loaded (unfiltered):', data);
    
    return data;
  },

  // ============================================
  // GET BY MEDIA ID
  // ============================================
  getAllByMediaId: async (mediaId: string): Promise<AdFormatsListResponse> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    const url = `${API_ENDPOINTS.radio.adFormat.getAll}?media_type=radio&media=${mediaId}`;
    console.log('🔍 Fetching ad formats for media ID:', mediaId);
    console.log('🔍 URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📡 Response status (by media ID):', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error response:', errorText);
      throw new Error(`Failed to fetch ad formats: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Ad formats loaded (by media ID):', data);
    return data;
  },

  // ============================================
  // GET SINGLE BY ID
  // ============================================
  getById: async (id: string): Promise<AdFormatResponse> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    const url = `${API_ENDPOINTS.radio.adFormat.getById(id)}?media_type=radio`;
    
    const response = await fetch(url, {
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

  // ============================================
  // UPDATE AD FORMAT
  // ============================================
  update: async (id: string, payload: Partial<CreateAdFormatPayload>): Promise<AdFormatResponse> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    console.log('🔧 Updating ad format:', id, payload);
    
    // ✅ Remove media, add media_type
    const { media, ...payloadWithoutMedia } = payload;
    const updatePayload = {
      ...payloadWithoutMedia,
      media_type: 'radio',
    };
    
    const url = `${API_ENDPOINTS.radio.adFormat.update(id)}?media_type=radio`;
    
    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updatePayload),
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

  // ============================================
  // DELETE AD FORMAT
  // ============================================
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    console.log('🗑️ Deleting ad format:', id);
    
    const url = `${API_ENDPOINTS.radio.adFormat.delete(id)}?media_type=radio`;
    
    const response = await fetch(url, {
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