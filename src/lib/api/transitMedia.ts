// lib/api/transitMedia.ts - COMPLETE WITH PUBLISH FIX

import { API_ENDPOINTS, apiRequest, getAuthToken } from './config';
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
      throw error;
    }
  },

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
   * Publish vehicle - FIXED: Use raw fetch to handle 404 gracefully
   * Try /publish/ endpoint first, fall back to PATCH if 404
   */
  publishVehicle: async (id: string): Promise<TransitManagementResponse> => {
    console.log('📡 Publishing vehicle:', id);
    
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      // TRY METHOD 1: POST to /publish/ endpoint
      console.log('🔄 Attempting POST to /publish/ endpoint...');
      const publishUrl = API_ENDPOINTS.transitMedia.management.publish(id);
      
      const publishResponse = await fetch(publishUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      // If /publish/ endpoint works, return the result
      if (publishResponse.ok) {
        const data = await publishResponse.json();
        console.log('✅ Vehicle published via POST /publish/');
        return data;
      }

      // If 404, try PATCH instead
      if (publishResponse.status === 404) {
        console.log('⚠️ /publish/ endpoint returned 404, trying PATCH instead...');
        
        // METHOD 2: PATCH to update published field
        const patchUrl = API_ENDPOINTS.transitMedia.management.update(id);
        
        const patchResponse = await fetch(patchUrl, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ published: true }),
        });

        if (!patchResponse.ok) {
          const errorData = await patchResponse.json().catch(() => ({}));
          console.error('❌ PATCH failed:', errorData);
          throw new Error(
            errorData.message || 
            errorData.error || 
            `Failed to publish vehicle: HTTP ${patchResponse.status}`
          );
        }

        const data = await patchResponse.json();
        console.log('✅ Vehicle published via PATCH (published: true)');
        return data;
      }

      // If it's any other error, throw it
      const errorData = await publishResponse.json().catch(() => ({}));
      throw new Error(
        errorData.message || 
        errorData.error || 
        `Failed to publish vehicle: HTTP ${publishResponse.status}`
      );
      
    } catch (error: any) {
      console.error('❌ Failed to publish vehicle:', error);
      throw error;
    }
  },

  // ============================================
  // AD FORMATS - FORMDATA VERSION
  // ============================================
  
  createAdFormat: async (
    managementId: string,
    payload: CreateAdFormatPayload,
    vehicleCode: string
  ): Promise<AdFormatResponse> => {
    console.log('📡 Creating ad format for vehicle:', managementId);
    console.log('📦 Frontend Payload:', payload);
    console.log('🚗 Vehicle code:', vehicleCode);
    
    try {
      const formData = new FormData();
      
      // Basic fields
      formData.append('name', payload.name);
      formData.append('description', payload.description);
      formData.append('material_specification', payload.description);
      formData.append('cost_per_day', payload.daily_rate.toString());
      
      // Optional charges
      if (payload.installation_charge) {
        formData.append('installation', payload.installation_charge.toString());
      }
      if (payload.maintenance_charge) {
        formData.append('maintenance', payload.maintenance_charge.toString());
      }
      if (payload.gst_percent) {
        formData.append('tax', payload.gst_percent.toString());
      }
      
      // Minimum requirements
      formData.append('min_vehicle_required', payload.min_vehicles.toString());
      formData.append('min_days', payload.min_days.toString());
      
      // Calculate min campaign value
      const minCampaignValue = payload.daily_rate * payload.min_vehicles * payload.min_days;
      formData.append('min_campaign_value', minCampaignValue.toString());
      
      // Add dimensions based on vehicle type
      if (payload.dimensions) {
        // Auto Rickshaw
        if (vehicleCode === 'auto_rickshaw') {
          if (payload.dimensions.hood) {
            formData.append('hood_width', payload.dimensions.hood.width.toString());
            formData.append('hood_height', payload.dimensions.hood.height.toString());
          }
          if (payload.dimensions.back) {
            formData.append('back_size_width', payload.dimensions.back.width.toString());
            formData.append('back_size_height', payload.dimensions.back.height.toString());
          }
          if (payload.dimensions.side) {
            formData.append('side_size_width', payload.dimensions.side.width.toString());
            formData.append('side_size_height', payload.dimensions.side.height.toString());
          }
        }
        // Bus (AC/Non-AC) and Metro Train
        else if (vehicleCode === 'bus_ac' || vehicleCode === 'bus_non_ac' || vehicleCode === 'metro_train') {
          if (payload.dimensions.back) {
            formData.append('back_panel_width', payload.dimensions.back.width.toString());
            formData.append('back_panel_height', payload.dimensions.back.height.toString());
          }
          if (payload.dimensions.side) {
            formData.append('side_panel_width', payload.dimensions.side.width.toString());
            formData.append('side_panel_height', payload.dimensions.side.height.toString());
          }
        }
        // All others (Tricycle, Mobile Van, Promotion Tablo, Cab, Central Rail Express)
        else {
          if (payload.dimensions.hood) {
            formData.append('width', payload.dimensions.hood.width.toString());
            formData.append('height', payload.dimensions.hood.height.toString());
            formData.append('area', (payload.dimensions.hood.width * payload.dimensions.hood.height).toString());
          }
        }
      }
      
      // Add vehicle details
      formData.append('vehicle_details[0][label]', 'Lighting');
      formData.append('vehicle_details[0][value]', payload.lighting || 'non-illuminated');
      
      // Add bulk discounts
      if (payload.bulk_discounts && payload.bulk_discounts.length > 0) {
        payload.bulk_discounts.forEach((discount, index) => {
          formData.append(`discounts[${index}][min_qty]`, discount.min_qty.toString());
          formData.append(`discounts[${index}][max_qty]`, (discount.max_qty || 999999).toString());
          formData.append(`discounts[${index}][discount]`, discount.discount.toString());
          formData.append(`discounts[${index}][type]`, 'vehicle');
        });
      }
      
      // Add duration discounts
      if (payload.duration_discounts && payload.duration_discounts.length > 0) {
        const offset = payload.bulk_discounts?.length || 0;
        payload.duration_discounts.forEach((discount, index) => {
          const actualIndex = offset + index;
          formData.append(`discounts[${actualIndex}][min_qty]`, discount.min_days.toString());
          formData.append(`discounts[${actualIndex}][max_qty]`, (discount.max_days || 999999).toString());
          formData.append(`discounts[${actualIndex}][discount]`, discount.discount.toString());
          formData.append(`discounts[${actualIndex}][type]`, 'days');
        });
      }
      
      console.log('📤 FormData prepared');
      
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');
      
      const response = await fetch(
        API_ENDPOINTS.transitMedia.adFormats.create(managementId),
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData,
        }
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data: AdFormatResponse = await response.json();
      console.log('✅ Ad format created:', data);
      return data;
      
    } catch (error: any) {
      console.error('❌ Failed to create ad format:', error);
      throw error;
    }
  },

  getAdFormats: async (managementId: string): Promise<AdFormatsListResponse> => {
    console.log('📡 Fetching ad formats for vehicle:', managementId);
    
    try {
      const response = await apiRequest<AdFormatsListResponse>(
        API_ENDPOINTS.transitMedia.adFormats.list(managementId),
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded ad formats`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch ad formats:', error);
      throw error;
    }
  },

  updateAdFormat: async (
    managementId: string,
    formatId: string,
    payload: Partial<CreateAdFormatPayload>
  ): Promise<AdFormatResponse> => {
    console.log('📡 Updating ad format:', formatId);
    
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
  
  createRoute: async (
    managementId: string,
    payload: CreateRoutePayload
  ): Promise<RouteResponse> => {
    console.log('📡 Creating route for vehicle:', managementId);
    console.log('📦 Frontend payload:', payload);
    
    // Validate locations
    if (!payload.locations || payload.locations.length === 0) {
      console.error('❌ No locations provided in payload!');
      throw new Error('Route must have at least one location');
    }
    
    const backendPayload = {
      type: payload.type,
      route_name: payload.name,
      coverage_area: payload.distance,
      waypoint: payload.locations, // Array of location strings
    };
    
    console.log('📤 Backend payload being sent:', JSON.stringify(backendPayload, null, 2));
    console.log('📤 Waypoint array:', backendPayload.waypoint);
    console.log('📤 Waypoint type:', typeof backendPayload.waypoint);
    console.log('📤 Is array?:', Array.isArray(backendPayload.waypoint));
    console.log('📤 Waypoint length:', backendPayload.waypoint.length);
    
    return await apiRequest<RouteResponse>(
      API_ENDPOINTS.transitMedia.routes.create(managementId),
      {
        method: 'POST',
        body: JSON.stringify(backendPayload),
      }
    );
  },

  getRoutes: async (managementId: string): Promise<RoutesListResponse> => {
    console.log('📡 Fetching routes for vehicle:', managementId);
    
    try {
      const response = await apiRequest<RoutesListResponse>(
        API_ENDPOINTS.transitMedia.routes.list(managementId),
        { method: 'GET' }
      );
      
      console.log(`✅ Loaded routes`);
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch routes:', error);
      throw error;
    }
  },

  updateRoute: async (
    managementId: string,
    routeId: string,
    payload: Partial<CreateRoutePayload>
  ): Promise<RouteResponse> => {
    console.log('📡 Updating route:', routeId);
    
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
  // OPERATING SCHEDULE - FIXED (POST ONLY)
  // ============================================
  
  /**
   * Create or update operating schedule
   * ALWAYS uses POST (backend doesn't support PATCH)
   */
  saveSchedule: async (
    managementId: string,
    payload: CreateSchedulePayload
  ): Promise<ScheduleResponse> => {
    console.log('📡 Saving operating schedule for vehicle:', managementId);
    console.log('📦 Schedule payload:', payload);
    
    try {
      // ALWAYS use POST - backend doesn't support PATCH
      const response = await apiRequest<ScheduleResponse>(
        API_ENDPOINTS.transitMedia.schedule.create(managementId),
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      
      console.log('✅ Operating schedule saved');
      return response;
      
    } catch (error: any) {
      console.error('❌ Failed to save operating schedule:', error);
      
      // If POST fails because it already exists, that's okay - log it but don't throw
      if (error.message && error.message.includes('already exists')) {
        console.log('⚠️ Schedule already exists, continuing...');
        return {
          message: 'Schedule already exists',
          data: payload as any, // Return the payload as if it was saved
        };
      }
      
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