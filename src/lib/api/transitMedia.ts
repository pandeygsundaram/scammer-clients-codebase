// lib/api/transitMedia.ts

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
   * Publish vehicle
   * Try POST /publish/ first, fall back to PATCH { published: true } if 404/405
   */
  publishVehicle: async (id: string): Promise<TransitManagementResponse> => {
    console.log('📡 Publishing vehicle:', id);
    
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      console.log('🔄 Attempting POST to /publish/ endpoint...');
      const publishUrl = API_ENDPOINTS.transitMedia.management.publish(id);
      
      const publishResponse = await fetch(publishUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (publishResponse.ok) {
        const data = await publishResponse.json();
        console.log('✅ Vehicle published via POST /publish/');
        return data;
      }

      if (publishResponse.status === 404 || publishResponse.status === 405) {
        console.log('⚠️ /publish/ endpoint not available, trying PATCH instead...');
        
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
  // AD FORMATS
  // ============================================
  
  /**
   * Create ad format using multipart/form-data.
   *
   * KEY FIX: Dimensions are sent as a JSON string in a single "dimensions" field,
   * matching the Postman working example:
   *   dimensions: {"hood_width":10,"hood_height":15,...}
   *
   * The original code sent individual fields (hood_width, hood_height, etc.)
   * but the backend expects a single JSON-encoded "dimensions" field.
   */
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
      
      // Calculate and append min campaign value
      const minCampaignValue = payload.daily_rate * payload.min_vehicles * payload.min_days;
      formData.append('min_campaign_value', minCampaignValue.toString());
      
      // Build dimensions object as JSON string (matches Postman working example)
      if (payload.dimensions) {
        const dims: Record<string, number> = {};
        const d = payload.dimensions;

        if (vehicleCode === 'auto_rickshaw') {
          if (d.hood) { dims.hood_width = d.hood.width;  dims.hood_height = d.hood.height; }
          if (d.back) { dims.back_size_width = d.back.width;  dims.back_size_height = d.back.height; }
          if (d.side) { dims.side_size_width = d.side.width;  dims.side_size_height = d.side.height; }
        } else if (['bus_ac', 'bus_non_ac', 'metro_train'].includes(vehicleCode)) {
          if (d.back) { dims.back_panel_width = d.back.width;  dims.back_panel_height = d.back.height; }
          if (d.side) { dims.side_panel_width = d.side.width;  dims.side_panel_height = d.side.height; }
        } else {
          // tricycle, mobile_van, cab, promotion_tablo, central_rail_express
          const src = d.hood || d.back || d.side;
          if (src) {
            dims.width = src.width;
            dims.height = src.height;
            dims.area = src.width * src.height;
          }
        }

        if (Object.keys(dims).length > 0) {
          formData.append('dimensions', JSON.stringify(dims));
        }
      }
      
      // Vehicle details — lighting as first entry
      const lightingValue = payload.lighting || 'non-illuminated';
      formData.append('vehicle_details[0][label]', 'Lighting');
      formData.append('vehicle_details[0][value]', lightingValue);
      
      // Bulk discounts (type: vehicle)
      let discountIndex = 0;
      if (payload.bulk_discounts && payload.bulk_discounts.length > 0) {
        payload.bulk_discounts.forEach((discount) => {
          formData.append(`discounts[${discountIndex}][type]`, 'vehicle');
          formData.append(`discounts[${discountIndex}][min_qty]`, discount.min_qty.toString());
          formData.append(`discounts[${discountIndex}][max_qty]`, (discount.max_qty ?? 999999).toString());
          formData.append(`discounts[${discountIndex}][discount]`, discount.discount.toString());
          discountIndex++;
        });
      }
      
      // Duration discounts (type: days)
      if (payload.duration_discounts && payload.duration_discounts.length > 0) {
        payload.duration_discounts.forEach((discount) => {
          formData.append(`discounts[${discountIndex}][type]`, 'days');
          formData.append(`discounts[${discountIndex}][min_qty]`, discount.min_days.toString());
          formData.append(`discounts[${discountIndex}][max_qty]`, (discount.max_days ?? 999999).toString());
          formData.append(`discounts[${discountIndex}][discount]`, discount.discount.toString());
          discountIndex++;
        });
      }
      
      console.log('📤 FormData prepared, sending...');
      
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
      
      console.log('✅ Loaded ad formats');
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
    
    if (!payload.locations || payload.locations.length === 0) {
      console.error('❌ No locations provided in payload!');
      throw new Error('Route must have at least one location');
    }
    
    // Map frontend field names → backend field names
    const backendPayload = {
      type: payload.type,
      route_name: payload.name,          // frontend: name   → backend: route_name
      coverage_area: payload.distance,   // frontend: distance → backend: coverage_area
      waypoint: payload.locations,       // frontend: locations → backend: waypoint
    };
    
    console.log('📤 Backend payload:', JSON.stringify(backendPayload, null, 2));
    
    return await apiRequest<RouteResponse>(
      API_ENDPOINTS.transitMedia.routes.create(managementId),
      {
        method: 'POST',
        body: JSON.stringify(backendPayload),
      }
    );
  },

  /**
   * Get routes for a vehicle
   * FIX: Use /fetch/route-details/ — the /route-details/ endpoint only accepts POST (returns 405 on GET)
   */
  getRoutes: async (managementId: string): Promise<RoutesListResponse> => {
    console.log('📡 Fetching routes for vehicle:', managementId);
    
    try {
      const response = await apiRequest<RoutesListResponse>(
        // FIXED: was routes.list which pointed to /route-details/ (POST-only)
        // Now uses /fetch/route-details/ which supports GET
        API_ENDPOINTS.transitMedia.routes.list(managementId),
        { method: 'GET' }
      );
      
      console.log('✅ Loaded routes');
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
  // OPERATING SCHEDULE
  // ============================================
  
  /**
   * Create or update operating schedule (POST only — backend doesn't support PATCH)
   */
  saveSchedule: async (
    managementId: string,
    payload: CreateSchedulePayload
  ): Promise<ScheduleResponse> => {
    console.log('📡 Saving operating schedule for vehicle:', managementId);
    console.log('📦 Schedule payload:', payload);
    
    try {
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
      
      if (error.message && error.message.includes('already exists')) {
        console.log('⚠️ Schedule already exists, continuing...');
        return {
          message: 'Schedule already exists',
          data: payload as any,
        };
      }
      
      throw error;
    }
  },

  /**
   * Get operating schedule
   * Uses /fetch/operating-schedule/ (config.schedule.get already points here)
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