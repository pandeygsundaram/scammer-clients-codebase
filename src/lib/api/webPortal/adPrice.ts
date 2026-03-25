// lib/api/webPortal/adPrice.ts - COMPLETE CRUD

import { 
  CreateAdPricePayload,
  AdPriceResponse,
  AdPricesListResponse,
  WebPortalCategory
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const adPriceAPI = {
  // CREATE
  create: async (payload: CreateAdPricePayload): Promise<AdPriceResponse> => {
    console.log('🔧 Creating ad price:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adPrice.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create ad price error:', errorText);
      throw new Error(`Failed to create ad price: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Ad price created:', result);
    return result;
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<AdPricesListResponse> => {
    const url = category 
      ? `${WEB_PORTAL_ENDPOINTS.adPrice.base}?category=${category}`
      : WEB_PORTAL_ENDPOINTS.adPrice.base;
    
    console.log('🔍 Fetching ad prices:', url);
    
    const response = await fetchWithAuth(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch ad prices error:', errorText);
      throw new Error(`Failed to fetch ad prices: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Ad prices loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<AdPriceResponse> => {
    console.log('🔍 Fetching ad price:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adPrice.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch ad price error:', errorText);
      throw new Error(`Failed to fetch ad price: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateAdPricePayload>): Promise<AdPriceResponse> => {
    console.log('🔧 Updating ad price:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adPrice.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update ad price error:', errorText);
      throw new Error(`Failed to update ad price: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Ad price updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting ad price:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.adPrice.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete ad price error:', errorText);
      throw new Error(`Failed to delete ad price: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Ad price deleted successfully' };
    }

    return response.json();
  },
};