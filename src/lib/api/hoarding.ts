import apiClient from "@/lib/api-client";
import { getAuthToken } from "./config"; // keep if manual token needed for something specific, but mostly apiClient handles it

export const HOARDING_API_ENDPOINTS = {
  fields: {
    category: "/api/hoarding/fields/category/",
    specialFeatures: "/api/hoarding/fields/special-features/",
    mediaType: "/api/hoarding/fields/media-type/?paginate=false",
    materials: "/api/hoarding/fields/materials/",
    frameType: "/api/hoarding/fields/frame-type/",
    areaType: "/api/hoarding/fields/area-type/",
    shelterType: "/api/hoarding/fields/shelter-type/",
    metroAdFormat: "/api/hoarding/fields/metro-ad-format/",
    railwayAdFormat: "/api/hoarding/fields/railway-ad-format/",
  },

  location: {
    cities: "/api/hoarding/city-list/",
    states: "/api/hoarding/state-list/",
    languages: "/api/hoarding/language-list/",
  },

  billboard: {
    create: "/api/hoarding/bill-board/",
    list: "/api/hoarding/bill-board/",
    getById: (id: string) => `/api/hoarding/bill-board/${id}/`,
    updateBasicDetails: (id: string) =>
      `/api/hoarding/bill-board/${id}/basic-details/`,
    updatePhysicalSpecs: (id: string) =>
      `/api/hoarding/bill-board/${id}/physical-specs/`,
    updateLocation: (id: string) => `/api/hoarding/bill-board/${id}/location/`,
    updatePricing: (id: string) => `/api/hoarding/bill-board/${id}/pricing/`,
    updateMedia: (id: string) => `/api/hoarding/bill-board/${id}/media/`,

    fetchBasicDetails: (id: string) =>
      `/api/hoarding/bill-board/${id}/fetch/basic-details/`,
    fetchPhysicalSpecs: (id: string) =>
      `/api/hoarding/bill-board/${id}/fetch/physical-specs/`,
    fetchLocation: (id: string) =>
      `/api/hoarding/bill-board/${id}/fetch/location/`,
    fetchPricing: (id: string) =>
      `/api/hoarding/bill-board/${id}/fetch/pricing/`,
    fetchMedia: (id: string) => `/api/hoarding/bill-board/${id}/fetch/media/`,
    fetchReview: (id: string) => `/api/hoarding/bill-board/${id}/fetch/review/`,

    removePricing: (pricingId: string) =>
      `/api/hoarding/remove-pricing/${pricingId}/`,
    removeMedia: (mediaId: string) => `/api/hoarding/remove-media/${mediaId}/`,
    delete: (id: string) => `/api/hoarding/bill-board/${id}/`,
  },
};

export interface HoardingFieldOption {
  id: string;
  name: string;
  code?: string;
  description?: string;
  is_custom?: boolean;
}

export interface CreateBillboardPayload {
  name: string;
  billbord_unique: string;
  description: string;
  ownership_details:
    | "company_owned"
    | "partner_vendor"
    | "third_party_agreement";
  category: string[];
  special_features?: string[];
  current_status:
    | "available"
    | "under_construction"
    | "under_maintenance"
    | "temporarily_unavailable"
    | "active_currently_booked";
  available_from: string;
}

export interface PhysicalSpecsPayload {
  width: number | string;
  height: number | string;
  media_type: string;
  material_type?: string;
  frame_type?: string;
  hoarding_details?: {
    lighting_type?: string;
    hoarding_type?: string;
    light_type?: string;
    num_of_lights?: number | string;
    pixel_pitch?: number | string;
    led_source?: string;
    color_temp?: string;
    light_display?: string;
    height_from_ground?: string;
    viewing_distance?: string;
    viewing_angle?: string;
    [key: string]: any;
  };
}

export interface LocationDetailsPayload {
  location_details: {
    address_1: string;
    address_2?: string;
    area: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    latitude: string;
    longitude: string;
    area_type: string;
    vehicle_count: number;
    pedestrian_count: number;
    daily_impression: number;
    monthly_impression: number;
    yearly_impression: number;
  };
}

export interface PricingPayload {
  base_price: string;
  min_booking_duration?: string;
  max_booking_duration?: string;
  duration_pricing: Array<{
    days: number;
    discount_percentage: string;
  }>;
  additional_charge: {
    material_cost: number;
    base_installation_fee: number;
    installation_type: string;
    monthly_maintenance: number;
    include_in_package: boolean;
  };
}

// ─── Helper: extract human-readable error from any API error body ─────
// Handles DRF field-level validation errors (422), nested errors, and plain messages

function extractErrorMessage(errorData: any, fallback: string): string {
  if (!errorData) return fallback;

  // Simple top-level message fields
  if (typeof errorData.message === "string" && errorData.message)
    return errorData.message;
  if (typeof errorData.error === "string" && errorData.error)
    return errorData.error;
  if (typeof errorData.detail === "string" && errorData.detail)
    return errorData.detail;

  // DRF-style field errors: { field: ["err1"] } or { data: { field: [...] } }
  const fieldErrors = errorData.data || errorData.errors || errorData;
  if (typeof fieldErrors === "object" && fieldErrors !== null) {
    const messages: string[] = [];
    for (const [key, value] of Object.entries(fieldErrors)) {
      if (Array.isArray(value)) {
        messages.push(`${key}: ${value.join(", ")}`);
      } else if (typeof value === "string") {
        messages.push(`${key}: ${value}`);
      } else if (typeof value === "object" && value !== null) {
        // Nested object (e.g. hoarding_details: { lighting_type: ["required"] })
        for (const [subKey, subVal] of Object.entries(
          value as Record<string, any>,
        )) {
          if (Array.isArray(subVal)) {
            messages.push(`${key}.${subKey}: ${subVal.join(", ")}`);
          } else if (typeof subVal === "string") {
            messages.push(`${key}.${subKey}: ${subVal}`);
          }
        }
      }
    }
    if (messages.length > 0) return messages.join(" | ");
  }

  return fallback;
}

export const hoardingAPI = {
  // ============================================
  // FIELD OPTIONS
  // ============================================

  async getCategories(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.category,
    );
    return res.data.results;
  },

  async getSpecialFeatures(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.specialFeatures,
    );
    return res.data.results;
  },

  async getMediaTypes(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.mediaType,
    );
    const data = res.data;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
  },

  async getMaterials(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.materials,
    );
    return res.data.results;
  },

  async getFrameTypes(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.frameType,
    );
    return res.data.results;
  },

  async getAreaTypes(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.areaType,
    );
    return res.data.results;
  },

  async getShelterTypes(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.shelterType,
    );
    return res.data.results;
  },

  async getMetroAdFormats(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.metroAdFormat,
    );
    return res.data.results;
  },

  async getRailwayAdFormats(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.fields.railwayAdFormat,
    );
    return res.data.results;
  },

  // ============================================
  // LOCATION
  // ============================================

  async getCities(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.location.cities,
    );
    return res.data.results;
  },

  async getStates(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.location.states,
    );
    return res.data.results;
  },

  async getLanguages(): Promise<HoardingFieldOption[]> {
    const res: any = await apiClient.get(
      HOARDING_API_ENDPOINTS.location.languages,
    );
    return res.data.results;
  },

  // ============================================
  // BILLBOARD CRUD
  // ============================================

  async getBillboards() {
    try {
      const res: any = await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.list,
      );
      console.log("✅ Billboards fetched successfully:", res);
      return res;
    } catch (error: any) {
      console.error("❌ Error in getBillboards:", error);
      if (error.code === "ERR_NETWORK") {
        return {
          status_code: 0,
          status: false,
          message: "Network error - please check your connection",
          data: { results: [], count: 0, total_count: 0 },
        };
      }
      throw error;
    }
  },

  async createBillboard(payload: CreateBillboardPayload) {
    try {
      console.log("📡 Creating billboard with payload:", payload);
      const res: any = await apiClient.post(
        HOARDING_API_ENDPOINTS.billboard.create,
        payload,
      );
      console.log("✅ Billboard created:", res);
      return res;
    } catch (error: any) {
      console.error("❌ Error creating billboard:", error);
      const errorData = error.response?.data;
      throw new Error(
        extractErrorMessage(errorData, "Failed to create billboard"),
      );
    }
  },

  async updateBasicDetails(id: string, payload: any) {
    try {
      console.log("📡 Updating basic details:", payload);
      const res: any = await apiClient.patch(
        HOARDING_API_ENDPOINTS.billboard.updateBasicDetails(id),
        payload,
      );
      return res;
    } catch (error: any) {
      console.error("❌ Error updating basic details:", error);
      const errorData = error.response?.data;
      throw new Error(
        extractErrorMessage(errorData, "Failed to update basic details"),
      );
    }
  },

  async updatePhysicalSpecs(id: string, payload: PhysicalSpecsPayload) {
    try {
      console.log(
        "📡 Updating physical specs — full payload:",
        JSON.stringify(payload, null, 2),
      );
      const res: any = await apiClient.patch(
        HOARDING_API_ENDPOINTS.billboard.updatePhysicalSpecs(id),
        payload,
      );
      console.log("✅ Physical specs updated:", res);
      return res;
    } catch (error: any) {
      console.error("❌ Error updating physical specs:", error);
      throw new Error(
        extractErrorMessage(
          error.response?.data,
          `Failed to update physical specs (HTTP ${error.response?.status})`,
        ),
      );
    }
  },

  async updateLocation(id: string, payload: LocationDetailsPayload) {
    try {
      console.log("📡 Updating location:", JSON.stringify(payload, null, 2));
      return await apiClient.patch(
        HOARDING_API_ENDPOINTS.billboard.updateLocation(id),
        payload,
      );
    } catch (error: any) {
      console.error("❌ Error updating location:", error);
      throw new Error(
        extractErrorMessage(
          error.response?.data,
          `Failed to update location (HTTP ${error.response?.status})`,
        ),
      );
    }
  },

  async updatePricing(id: string, payload: PricingPayload) {
    try {
      console.log("📡 Updating pricing:", JSON.stringify(payload, null, 2));
      return await apiClient.patch(
        HOARDING_API_ENDPOINTS.billboard.updatePricing(id),
        payload,
      );
    } catch (error: any) {
      console.error("❌ Error updating pricing:", error);
      throw new Error(
        extractErrorMessage(
          error.response?.data,
          `Failed to update pricing (HTTP ${error.response?.status})`,
        ),
      );
    }
  },

  async uploadMedia(id: string, files: File[]) {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`media_files[${index}][type]`, "image");
        formData.append(`media_files[${index}][file]`, file);
      });
      console.log("📡 Uploading media files...");
      return await apiClient.patch(
        HOARDING_API_ENDPOINTS.billboard.updateMedia(id),
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
    } catch (error: any) {
      console.error("❌ Error uploading media:", error);
      throw new Error(
        extractErrorMessage(error.response?.data, "Failed to upload media"),
      );
    }
  },

  // ============================================
  // FETCH SPECIFIC DATA
  // ============================================

  async fetchBasicDetails(id: string) {
    try {
      return await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.fetchBasicDetails(id),
      );
    } catch (error) {
      console.error("Error fetching basic details:", error);
      throw error;
    }
  },

  async fetchPhysicalSpecs(id: string) {
    try {
      return await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.fetchPhysicalSpecs(id),
      );
    } catch (error) {
      console.error("Error fetching physical specs:", error);
      throw error;
    }
  },

  async fetchLocation(id: string) {
    try {
      return await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.fetchLocation(id),
      );
    } catch (error) {
      console.error("Error fetching location:", error);
      throw error;
    }
  },

  async fetchPricing(id: string) {
    try {
      return await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.fetchPricing(id),
      );
    } catch (error) {
      console.error("Error fetching pricing:", error);
      throw error;
    }
  },

  async fetchMedia(id: string) {
    try {
      return await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.fetchMedia(id),
      );
    } catch (error) {
      console.error("Error fetching media:", error);
      throw error;
    }
  },

  async fetchReview(id: string) {
    try {
      return await apiClient.get(
        HOARDING_API_ENDPOINTS.billboard.fetchReview(id),
      );
    } catch (error) {
      console.error("Error fetching review:", error);
      throw error;
    }
  },

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  async deleteBillboard(id: string) {
    try {
      await apiClient.delete(HOARDING_API_ENDPOINTS.billboard.delete(id));
      return { success: true, message: "Billboard deleted successfully" };
    } catch (error: any) {
      console.error("❌ Error deleting billboard:", error);
      throw new Error(
        extractErrorMessage(error.response?.data, "Failed to delete billboard"),
      );
    }
  },

  async removePricing(pricingId: string) {
    try {
      await apiClient.delete(
        HOARDING_API_ENDPOINTS.billboard.removePricing(pricingId),
      );
      return { success: true, message: "Pricing removed successfully" };
    } catch (error: any) {
      console.error("❌ Error removing pricing:", error);
      throw new Error(
        extractErrorMessage(error.response?.data, "Failed to remove pricing"),
      );
    }
  },

  async removeMedia(mediaId: string) {
    try {
      await apiClient.delete(
        HOARDING_API_ENDPOINTS.billboard.removeMedia(mediaId),
      );
      return { success: true, message: "Media removed successfully" };
    } catch (error: any) {
      console.error("❌ Error removing media:", error);
      throw new Error(
        extractErrorMessage(error.response?.data, "Failed to remove media"),
      );
    }
  },
};
