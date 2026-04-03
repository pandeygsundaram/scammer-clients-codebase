import apiClient from "../api-client";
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
} from '../../types/transitMedia';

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
    return await apiClient.get('/api/transit-mode/transit-mode/');
  },

  // ============================================
  // LOCATIONS (Cities & States)
  // ============================================
  
  getCities: async (): Promise<CitiesResponse> => {
    console.log('📡 Fetching cities');
    return await apiClient.get('/api/hoarding/city-list/');
  },

  getStates: async (): Promise<StatesResponse> => {
    console.log('📡 Fetching states');
    return await apiClient.get('/api/hoarding/state-list/');
  },

  // ============================================
  // TRANSIT MANAGEMENT (Vehicle CRUD)
  // ============================================
  
  createVehicle: async (payload: CreateTransitManagementPayload): Promise<TransitManagementResponse> => {
    console.log('📡 Creating transit management', payload);
    return await apiClient.post('/api/transit-mode/transit-management/', payload);
  },

  getVehicles: async (): Promise<TransitManagementListResponse> => {
    console.log('📡 Fetching transit management list');
    return await apiClient.get('/api/transit-mode/transit-management/');
  },

  getVehicleById: async (id: string): Promise<TransitManagementResponse> => {
    console.log('📡 Fetching vehicle:', id);
    return await apiClient.get(`/api/transit-mode/transit-management/${id}/`);
  },

  updateVehicle: async (id: string, payload: Partial<CreateTransitManagementPayload>): Promise<TransitManagementResponse> => {
    console.log('📡 Updating vehicle:', id, payload);
    return await apiClient.patch(`/api/transit-mode/transit-management/${id}/`, payload);
  },

  deleteVehicle: async (id: string): Promise<void> => {
    console.log('📡 Deleting vehicle:', id);
    return await apiClient.delete(`/api/transit-mode/transit-management/${id}/`);
  },

  /**
   * Publish vehicle
   */
  publishVehicle: async (id: string): Promise<TransitManagementResponse> => {
    console.log('📡 Publishing vehicle:', id);
    try {
      // Try POST /publish/ first
      return await apiClient.post(`/api/transit-mode/transit-management/${id}/publish/`);
    } catch (error: any) {
      if (error.response?.status === 404 || error.response?.status === 405) {
        console.log('⚠️ /publish/ endpoint not available, trying PATCH instead...');
        return await apiClient.patch(`/api/transit-mode/transit-management/${id}/`, { published: true });
      }
      throw error;
    }
  },

  // ============================================
  // AD FORMATS
  // ============================================
  
  createAdFormat: async (
    managementId: string,
    payload: CreateAdFormatPayload,
    vehicleCode: string
  ): Promise<AdFormatResponse> => {
    console.log('📡 Creating ad format for vehicle:', managementId);
    
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('description', payload.description);
    formData.append('material_specification', payload.description);
    formData.append('cost_per_day', payload.daily_rate.toString());
    
    if (payload.installation_charge) formData.append('installation', payload.installation_charge.toString());
    if (payload.maintenance_charge)  formData.append('maintenance', payload.maintenance_charge.toString());
    if (payload.gst_percent)        formData.append('tax', payload.gst_percent.toString());
    
    formData.append('min_vehicle_required', payload.min_vehicles.toString());
    formData.append('min_days', payload.min_days.toString());
    
    const minCampaignValue = payload.daily_rate * payload.min_vehicles * payload.min_days;
    formData.append('min_campaign_value', minCampaignValue.toString());
    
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
        const src = d.hood || d.back || d.side;
        if (src) { dims.width = src.width; dims.height = src.height; dims.area = src.width * src.height; }
      }

      if (Object.keys(dims).length > 0) {
        formData.append('dimensions', JSON.stringify(dims));
      }
    }
    
    formData.append('vehicle_details[0][label]', 'Lighting');
    formData.append('vehicle_details[0][value]', payload.lighting || 'non-illuminated');
    
    let discountIndex = 0;
    if (payload.bulk_discounts) {
      payload.bulk_discounts.forEach((discount: any) => {
        formData.append(`discounts[${discountIndex}][type]`, 'vehicle');
        formData.append(`discounts[${discountIndex}][min_qty]`, discount.min_qty.toString());
        formData.append(`discounts[${discountIndex}][max_qty]`, (discount.max_qty ?? 999999).toString());
        formData.append(`discounts[${discountIndex}][discount]`, discount.discount.toString());
        discountIndex++;
      });
    }
    
    if (payload.duration_discounts) {
      payload.duration_discounts.forEach((discount: any) => {
        formData.append(`discounts[${discountIndex}][type]`, 'days');
        formData.append(`discounts[${discountIndex}][min_qty]`, discount.min_days.toString());
        formData.append(`discounts[${discountIndex}][max_qty]`, (discount.max_days ?? 999999).toString());
        formData.append(`discounts[${discountIndex}][discount]`, discount.discount.toString());
        discountIndex++;
      });
    }

    return await apiClient.post(`/api/transit-mode/transit-management/${managementId}/ad-formats/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  getAdFormats: async (managementId: string): Promise<AdFormatsListResponse> => {
    console.log('📡 Fetching ad formats for vehicle:', managementId);
    return await apiClient.get(`/api/transit-mode/transit-management/${managementId}/fetch/ad-formats/`);
  },

  updateAdFormat: async (managementId: string, formatId: string, payload: Partial<CreateAdFormatPayload>): Promise<AdFormatResponse> => {
    console.log('📡 Updating ad format:', formatId);
    return await apiClient.patch(`/api/transit-mode/transit-management/${managementId}/ad-formats/${formatId}/`, payload);
  },

  deleteAdFormat: async (managementId: string, formatId: string): Promise<void> => {
    console.log('📡 Deleting ad format:', formatId);
    return await apiClient.delete(`/api/transit-mode/transit-management/${managementId}/ad-formats/${formatId}/`);
  },

  // ============================================
  // ROUTES
  // ============================================
  
  createRoute: async (managementId: string, payload: CreateRoutePayload): Promise<RouteResponse> => {
    console.log('📡 Creating route for vehicle:', managementId);
    if (!payload.locations?.length) throw new Error('Route must have at least one location');
    
    const backendPayload = {
      type: payload.type,
      route_name: payload.name,
      coverage_area: payload.distance,
      waypoint: payload.locations,
    };
    
    return await apiClient.post(`/api/transit-mode/transit-management/${managementId}/route-details/`, backendPayload);
  },

  getRoutes: async (managementId: string): Promise<RoutesListResponse> => {
    console.log('📡 Fetching routes for vehicle:', managementId);
    return await apiClient.get(`/api/transit-mode/transit-management/${managementId}/route-details/`);
  },

  updateRoute: async (managementId: string, routeId: string, payload: Partial<CreateRoutePayload>): Promise<RouteResponse> => {
    console.log('📡 Updating route:', routeId);
    return await apiClient.patch(`/api/transit-mode/transit-management/${managementId}/route-details/${routeId}/`, payload);
  },

  deleteRoute: async (managementId: string, routeId: string): Promise<void> => {
    console.log('📡 Deleting route:', routeId);
    return await apiClient.delete(`/api/transit-mode/transit-management/${managementId}/route-details/${routeId}/`);
  },

  // ============================================
  // OPERATING SCHEDULE
  // ============================================
  
  saveSchedule: async (managementId: string, payload: CreateSchedulePayload): Promise<ScheduleResponse> => {
    console.log('📡 Saving operating schedule for vehicle:', managementId);
    return await apiClient.post(`/api/transit-mode/transit-management/${managementId}/operating-schedule/`, payload);
  },

  getSchedule: async (managementId: string): Promise<ScheduleResponse> => {
    console.log('📡 Fetching operating schedule:', managementId);
    return await apiClient.get(`/api/transit-mode/transit-management/${managementId}/fetch/operating-schedule/`);
  },

  // ============================================
  // PREVIEW
  // ============================================
  
  getPreview: async (managementId: string): Promise<PreviewResponse> => {
    console.log('📡 Fetching preview for vehicle:', managementId);
    return await apiClient.get(`/api/transit-mode/transit-management/${managementId}/fetch/preview/`);
  },
};
