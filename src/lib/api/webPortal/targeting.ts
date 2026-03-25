// lib/api/webPortal/targeting.ts - COMPLETE CRUD

import { 
  CreateTargetingPayload,
  TargetingResponse,
  TargetingsListResponse,
  WebPortalCategory,
  TargetingType
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const targetingAPI = {
  // CREATE
  create: async (payload: CreateTargetingPayload): Promise<TargetingResponse> => {
    console.log('🔧 Creating targeting:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.targeting.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create targeting error:', errorText);
      throw new Error(`Failed to create targeting: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Targeting created:', result);
    return result;
  },

  // GET ALL (with optional filters)
  getAll: async (category?: WebPortalCategory, targetingType?: TargetingType): Promise<TargetingsListResponse> => {
    let url = WEB_PORTAL_ENDPOINTS.targeting.base;
    const params = new URLSearchParams();
    
    if (category) params.append('category', category);
    if (targetingType) params.append('targeting_type', targetingType);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    console.log('🔍 Fetching targetings:', url);
    
    const response = await fetchWithAuth(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch targetings error:', errorText);
      throw new Error(`Failed to fetch targetings: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Targetings loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<TargetingResponse> => {
    console.log('🔍 Fetching targeting:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.targeting.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch targeting error:', errorText);
      throw new Error(`Failed to fetch targeting: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateTargetingPayload>): Promise<TargetingResponse> => {
    console.log('🔧 Updating targeting:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.targeting.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update targeting error:', errorText);
      throw new Error(`Failed to update targeting: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Targeting updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting targeting:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.targeting.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete targeting error:', errorText);
      throw new Error(`Failed to delete targeting: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Targeting deleted successfully' };
    }

    return response.json();
  },
};