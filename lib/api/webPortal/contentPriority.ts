// lib/api/webPortal/contentPriority.ts - COMPLETE CRUD

import { 
  CreateContentPriorityPayload,
  ContentPriorityResponse,
  ContentPrioritiesListResponse,
  WebPortalCategory
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const contentPriorityAPI = {
  // CREATE
  create: async (payload: CreateContentPriorityPayload): Promise<ContentPriorityResponse> => {
    console.log('🔧 Creating content priority:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentPriority.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create content priority error:', errorText);
      throw new Error(`Failed to create content priority: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Content priority created:', result);
    return result;
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<ContentPrioritiesListResponse> => {
    const url = category 
      ? `${WEB_PORTAL_ENDPOINTS.contentPriority.base}?category=${category}`
      : WEB_PORTAL_ENDPOINTS.contentPriority.base;
    
    console.log('🔍 Fetching content priorities:', url);
    
    const response = await fetchWithAuth(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch content priorities error:', errorText);
      throw new Error(`Failed to fetch content priorities: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Content priorities loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<ContentPriorityResponse> => {
    console.log('🔍 Fetching content priority:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentPriority.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch content priority error:', errorText);
      throw new Error(`Failed to fetch content priority: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateContentPriorityPayload>): Promise<ContentPriorityResponse> => {
    console.log('🔧 Updating content priority:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentPriority.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update content priority error:', errorText);
      throw new Error(`Failed to update content priority: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Content priority updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting content priority:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentPriority.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete content priority error:', errorText);
      throw new Error(`Failed to delete content priority: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Content priority deleted successfully' };
    }

    return response.json();
  },
};