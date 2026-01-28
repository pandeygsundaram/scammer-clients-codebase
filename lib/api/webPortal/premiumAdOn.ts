// lib/api/webPortal/premiumAdOn.ts - COMPLETE CRUD

import { 
  CreatePremiumAdOnPayload,
  PremiumAdOnResponse,
  PremiumAdOnsListResponse,
  WebPortalCategory
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const premiumAdOnAPI = {
  // CREATE
  create: async (payload: CreatePremiumAdOnPayload): Promise<PremiumAdOnResponse> => {
    console.log('🔧 Creating premium ad-on:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.premiumAdOn.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create premium ad-on error:', errorText);
      throw new Error(`Failed to create premium ad-on: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Premium ad-on created:', result);
    return result;
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<PremiumAdOnsListResponse> => {
    const url = category 
      ? `${WEB_PORTAL_ENDPOINTS.premiumAdOn.base}?category=${category}`
      : WEB_PORTAL_ENDPOINTS.premiumAdOn.base;
    
    console.log('🔍 Fetching premium ad-ons:', url);
    
    const response = await fetchWithAuth(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch premium ad-ons error:', errorText);
      throw new Error(`Failed to fetch premium ad-ons: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Premium ad-ons loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<PremiumAdOnResponse> => {
    console.log('🔍 Fetching premium ad-on:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.premiumAdOn.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch premium ad-on error:', errorText);
      throw new Error(`Failed to fetch premium ad-on: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreatePremiumAdOnPayload>): Promise<PremiumAdOnResponse> => {
    console.log('🔧 Updating premium ad-on:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.premiumAdOn.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update premium ad-on error:', errorText);
      throw new Error(`Failed to update premium ad-on: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Premium ad-on updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting premium ad-on:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.premiumAdOn.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete premium ad-on error:', errorText);
      throw new Error(`Failed to delete premium ad-on: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Premium ad-on deleted successfully' };
    }

    return response.json();
  },
};