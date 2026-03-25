// lib/api/webPortal/contentRequirements.ts - COMPLETE CRUD

import { 
  CreateContentRequirementPayload,
  ContentRequirementResponse,
  ContentRequirementsListResponse
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const contentRequirementsAPI = {
  // CREATE
  create: async (payload: CreateContentRequirementPayload): Promise<ContentRequirementResponse> => {
    console.log('🔧 Creating content requirement:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentRequirements.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create content requirement error:', errorText);
      throw new Error(`Failed to create content requirement: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Content requirement created:', result);
    return result;
  },

  // GET ALL
  getAll: async (): Promise<ContentRequirementsListResponse> => {
    console.log('🔍 Fetching all content requirements');
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentRequirements.base);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch content requirements error:', errorText);
      throw new Error(`Failed to fetch content requirements: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Content requirements loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<ContentRequirementResponse> => {
    console.log('🔍 Fetching content requirement:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentRequirements.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch content requirement error:', errorText);
      throw new Error(`Failed to fetch content requirement: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateContentRequirementPayload>): Promise<ContentRequirementResponse> => {
    console.log('🔧 Updating content requirement:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentRequirements.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update content requirement error:', errorText);
      throw new Error(`Failed to update content requirement: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Content requirement updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting content requirement:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.contentRequirements.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete content requirement error:', errorText);
      throw new Error(`Failed to delete content requirement: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Content requirement deleted successfully' };
    }

    return response.json();
  },
};