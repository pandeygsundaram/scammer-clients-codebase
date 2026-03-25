// lib/api/webPortal/adType.ts - COMPLETE CRUD

import { 
  CreateAdTypePayload,
  AdTypeResponse,
  AdTypesListResponse,
  WebPortalCategory
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const adTypeAPI = {
  // CREATE
  create: async (payload: CreateAdTypePayload): Promise<AdTypeResponse> => {
    console.log('🔧 Creating ad type:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adType.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create ad type error:', errorText);
      throw new Error(`Failed to create ad type: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Ad type created:', result);
    return result;
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<AdTypesListResponse> => {
    const url = category 
      ? `${WEB_PORTAL_ENDPOINTS.adType.base}?category=${category}`
      : WEB_PORTAL_ENDPOINTS.adType.base;
    
    console.log('🔍 Fetching ad types:', url);
    
    const response = await fetchWithAuth(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch ad types error:', errorText);
      throw new Error(`Failed to fetch ad types: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Ad types loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<AdTypeResponse> => {
    console.log('🔍 Fetching ad type:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adType.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch ad type error:', errorText);
      throw new Error(`Failed to fetch ad type: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateAdTypePayload>): Promise<AdTypeResponse> => {
    console.log('🔧 Updating ad type:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adType.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update ad type error:', errorText);
      throw new Error(`Failed to update ad type: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Ad type updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting ad type:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adType.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete ad type error:', errorText);
      throw new Error(`Failed to delete ad type: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Ad type deleted successfully' };
    }

    return response.json();
  },
};