// lib/api/transitMedia.ts

import { API_ENDPOINTS, apiRequest } from './config';
import type {
  TransitModesResponse,
  CitiesResponse,
  StatesResponse,
  CreateTransitManagementPayload,
  TransitManagementResponse,
  TransitManagementListResponse,
  CreateAdFormatPayload,
  AdFormatResponse,
  AdFormatsListResponse,
  CreateRoutePayload,
  RouteResponse,
  RoutesListResponse,
  CreateSchedulePayload,
  ScheduleResponse,
  PreviewResponse,
} from '@/types/transitMedia';

/**
 * Transit Media API
 * Complete API integration for vehicle management system
 */
export const transitMediaAPI = {
  // ============================================
  // TRANSIT MODES (Vehicle Types)
  // ============================================
  
  /**
   * Get all available transit modes (vehicle types)
   */
  getTransitModes: async (): Promise<TransitModesResponse> => {
    console.log('📡 Fetching transit modes');
    
    try {
      const response = await apiRequest<TransitModesResponse>(
        API_ENDPOINTS.transitMedia.transitModes,
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ${response.data.count} transit modes`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch transit modes:', error);
      throw error;
    }
  },

  // ============================================
  // LOCATIONS (Cities & States)
  // ============================================
  
  /**
   * Get all cities
   */
  getCities: async (): Promise<CitiesResponse> => {
    console.log('📡 Fetching cities');
    
    try {
      const response = await apiRequest<CitiesResponse>(
        API_ENDPOINTS.locations.cities,
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ${response.data.count} cities`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch cities:', error);
      throw error;
    }
  },

  /**
   * Get all states
   */
  getStates: async (): Promise<StatesResponse> => {
    console.log('📡 Fetching states');
    
    try {
      const response = await apiRequest<StatesResponse>(
        API_ENDPOINTS.locations.states,
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ${response.data.count} states`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch states:', error);
      throw error;
    }
  },

  // ============================================
  // TRANSIT MANAGEMENT (Vehicle CRUD)
  // ============================================
  
  /**
   * Create new transit management (vehicle)
   */
 /**
 * Create new transit management (vehicle)
 */
createVehicle: async (
  payload: CreateTransitManagementPayload
): Promise<TransitManagementResponse> => {
  console.log('📡 Creating transit management');
  console.log('📦 Payload being sent:', JSON.stringify(payload, null, 2));
  
  try {
    const response = await apiRequest<TransitManagementResponse>(
      API_ENDPOINTS.transitMedia.management.create,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    
    console.log('✅ Transit management created:', response.data.id);
    return response;
  } catch (error: any) {
    console.error('❌ Failed to create transit management');
    console.error('❌ Error details:', error);
    
    // Try to get more error info from the response
    if (error.response) {
      console.error('❌ Response data:', error.response);
    }
    
    throw error;
  }
},

  /**
   * Get all vehicles
   */
  getVehicles: async (): Promise<TransitManagementListResponse> => {
    console.log('📡 Fetching transit management list');
    
    try {
      const response = await apiRequest<TransitManagementListResponse>(
        API_ENDPOINTS.transitMedia.management.list,
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ${response.data.results.length} vehicles`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch vehicles:', error);
      throw error;
    }
  },

  /**
   * Get vehicle by ID
   */
  getVehicleById: async (id: string): Promise<TransitManagementResponse> => {
    console.log('📡 Fetching vehicle:', id);
    
    try {
      const response = await apiRequest<TransitManagementResponse>(
        API_ENDPOINTS.transitMedia.management.getById(id),
        { method: 'GET' }
      );
      
      console.log('✅ Vehicle loaded:', response.data.name);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch vehicle:', error);
      throw error;
    }
  },

  /**
   * Update vehicle
   */
  updateVehicle: async (
    id: string,
    payload: Partial<CreateTransitManagementPayload>
  ): Promise<TransitManagementResponse> => {
    console.log('📡 Updating vehicle:', id, payload);
    
    try {
      const response = await apiRequest<TransitManagementResponse>(
        API_ENDPOINTS.transitMedia.management.update(id),
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Vehicle updated:', response.data.id);
      return response;
    } catch (error) {
      console.error('❌ Failed to update vehicle:', error);
      throw error;
    }
  },

  /**
   * Delete vehicle
   */
  deleteVehicle: async (id: string): Promise<void> => {
    console.log('📡 Deleting vehicle:', id);
    
    try {
      await apiRequest<void>(
        API_ENDPOINTS.transitMedia.management.delete(id),
        { method: 'DELETE' }
      );
      
      console.log('✅ Vehicle deleted');
    } catch (error) {
      console.error('❌ Failed to delete vehicle:', error);
      throw error;
    }
  },

  /**
   * Publish vehicle
   */
  publishVehicle: async (id: string): Promise<TransitManagementResponse> => {
    console.log('📡 Publishing vehicle:', id);
    
    try {
      const response = await apiRequest<TransitManagementResponse>(
        API_ENDPOINTS.transitMedia.management.publish(id),
        { method: 'POST' }
      );
      
      console.log('✅ Vehicle published');
      return response;
    } catch (error) {
      console.error('❌ Failed to publish vehicle:', error);
      throw error;
    }
  },

  // ============================================
  // AD FORMATS
  // ============================================
  
  /**
   * Create ad format
   */
  createAdFormat: async (
    managementId: string,
    payload: CreateAdFormatPayload
  ): Promise<AdFormatResponse> => {
    console.log('📡 Creating ad format for vehicle:', managementId, payload);
    
    try {
      const response = await apiRequest<AdFormatResponse>(
        API_ENDPOINTS.transitMedia.adFormats.create(managementId),
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Ad format created:', response.data.id);
      return response;
    } catch (error) {
      console.error('❌ Failed to create ad format:', error);
      throw error;
    }
  },

  /**
   * Get ad formats for vehicle
   */
  getAdFormats: async (managementId: string): Promise<AdFormatsListResponse> => {
    console.log('📡 Fetching ad formats for vehicle:', managementId);
    
    try {
      const response = await apiRequest<AdFormatsListResponse>(
        API_ENDPOINTS.transitMedia.adFormats.list(managementId),
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ${response.data.length} ad formats`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch ad formats:', error);
      throw error;
    }
  },

  /**
   * Update ad format
   */
  updateAdFormat: async (
    managementId: string,
    formatId: string,
    payload: Partial<CreateAdFormatPayload>
  ): Promise<AdFormatResponse> => {
    console.log('📡 Updating ad format:', formatId, payload);
    
    try {
      const response = await apiRequest<AdFormatResponse>(
        API_ENDPOINTS.transitMedia.adFormats.update(managementId, formatId),
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Ad format updated');
      return response;
    } catch (error) {
      console.error('❌ Failed to update ad format:', error);
      throw error;
    }
  },

  /**
   * Delete ad format
   */
  deleteAdFormat: async (managementId: string, formatId: string): Promise<void> => {
    console.log('📡 Deleting ad format:', formatId);
    
    try {
      await apiRequest<void>(
        API_ENDPOINTS.transitMedia.adFormats.delete(managementId, formatId),
        { method: 'DELETE' }
      );
      
      console.log('✅ Ad format deleted');
    } catch (error) {
      console.error('❌ Failed to delete ad format:', error);
      throw error;
    }
  },

  // ============================================
  // ROUTES
  // ============================================
  
  /**
   * Create route
   */
  createRoute: async (
    managementId: string,
    payload: CreateRoutePayload
  ): Promise<RouteResponse> => {
    console.log('📡 Creating route for vehicle:', managementId, payload);
    
    try {
      const response = await apiRequest<RouteResponse>(
        API_ENDPOINTS.transitMedia.routes.create(managementId),
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Route created:', response.data.id);
      return response;
    } catch (error) {
      console.error('❌ Failed to create route:', error);
      throw error;
    }
  },

  /**
   * Get routes for vehicle
   */
  getRoutes: async (managementId: string): Promise<RoutesListResponse> => {
    console.log('📡 Fetching routes for vehicle:', managementId);
    
    try {
      const response = await apiRequest<RoutesListResponse>(
        API_ENDPOINTS.transitMedia.routes.list(managementId),
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ${response.data.length} routes`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch routes:', error);
      throw error;
    }
  },

  /**
   * Update route
   */
  updateRoute: async (
    managementId: string,
    routeId: string,
    payload: Partial<CreateRoutePayload>
  ): Promise<RouteResponse> => {
    console.log('📡 Updating route:', routeId, payload);
    
    try {
      const response = await apiRequest<RouteResponse>(
        API_ENDPOINTS.transitMedia.routes.update(managementId, routeId),
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Route updated');
      return response;
    } catch (error) {
      console.error('❌ Failed to update route:', error);
      throw error;
    }
  },

  /**
   * Delete route
   */
  deleteRoute: async (managementId: string, routeId: string): Promise<void> => {
    console.log('📡 Deleting route:', routeId);
    
    try {
      await apiRequest<void>(
        API_ENDPOINTS.transitMedia.routes.delete(managementId, routeId),
        { method: 'DELETE' }
      );
      
      console.log('✅ Route deleted');
    } catch (error) {
      console.error('❌ Failed to delete route:', error);
      throw error;
    }
  },

  // ============================================
  // OPERATING SCHEDULE
  // ============================================
  
  /**
   * Create or update operating schedule
   * Automatically detects whether to POST or PATCH
   */
  saveSchedule: async (
    managementId: string,
    payload: CreateSchedulePayload
  ): Promise<ScheduleResponse> => {
    console.log('📡 Saving operating schedule:', managementId, payload);
    
    try {
      // Try to get existing schedule first
      let method: 'POST' | 'PATCH' = 'POST';
      
      try {
        await apiRequest(
          API_ENDPOINTS.transitMedia.schedule.get(managementId),
          { method: 'GET' }
        );
        // If successful, schedule exists, so use PATCH
        method = 'PATCH';
      } catch {
        // Schedule doesn't exist, use POST
        method = 'POST';
      }
      
      const endpoint = method === 'POST'
        ? API_ENDPOINTS.transitMedia.schedule.create(managementId)
        : API_ENDPOINTS.transitMedia.schedule.update(managementId);
      
      const response = await apiRequest<ScheduleResponse>(
        endpoint,
        {
          method,
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Operating schedule saved');
      return response;
    } catch (error) {
      console.error('❌ Failed to save operating schedule:', error);
      throw error;
    }
  },

  /**
   * Get operating schedule
   */
  getSchedule: async (managementId: string): Promise<ScheduleResponse> => {
    console.log('📡 Fetching operating schedule:', managementId);
    
    try {
      const response = await apiRequest<ScheduleResponse>(
        API_ENDPOINTS.transitMedia.schedule.get(managementId),
        { method: 'GET' }
      );
      
      console.log('✅ Operating schedule loaded');
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch operating schedule:', error);
      throw error;
    }
  },

  // ============================================
  // PREVIEW
  // ============================================
  
  /**
   * Get preview of vehicle with all details
   */
  getPreview: async (managementId: string): Promise<PreviewResponse> => {
    console.log('📡 Fetching preview for vehicle:', managementId);
    
    try {
      const response = await apiRequest<PreviewResponse>(
        API_ENDPOINTS.transitMedia.preview(managementId),
        { method: 'GET' }
      );
      
      console.log('✅ Preview loaded');
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch preview:', error);
      throw error;
    }
  },
};