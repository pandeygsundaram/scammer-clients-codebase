// lib/api/PublicationProfiles/transitAgencyProfile.ts - TRANSIT AGENCY API
import apiClient from "../../api-client";
import { 
  TransitAgencyProfile, 
  TransitAgencyProfileResponse,
  UpdateTransitProfilePayload 
} from "@/types/transitMedia";

export const transitAgencyProfileAPI = {
  getProfile: async function(): Promise<TransitAgencyProfile | null> {
    try {
      const res = await apiClient.get('/api/transit/producer/agency-profile/') as any;
      const json = res.data || res;

      if (json.data) {
        return json.data;
      }

      return null;
    } catch (error: any) {
      console.error("❌ Error fetching transit agency profile:", error);
      
      const errorData = error.response?.data || {};
      
      // Check if error is "No agency found"
      if (errorData.errors?.agency?.[0] === "No agency found for this user") {
        return null;
      }
      
      if (error.response?.status === 400 || error.response?.status === 401) {
        return null;
      }
      
      return null;
    }
  },

  updateProfile: async function(payload: UpdateTransitProfilePayload): Promise<TransitAgencyProfile> {
    try {
      const res = await apiClient.post('/api/transit/producer/agency-profile/', payload) as any;
      const json = res.data || res;

      if (json.data) {
        return json.data;
      }

      throw new Error("Failed to update profile - no data returned");
    } catch (error: any) {
      console.error("❌ Error updating transit agency profile:", error);
      const err = error.response?.data || {};
      throw new Error(err?.message || err?.detail || `Error: ${error.message}`);
    }
  },

  updateAgencyDetails: async function(details: {
    name: string;
    tagline: string;
    description: string;
    campaign_tax: number;
    cityIds?: string[];
  }): Promise<TransitAgencyProfile> {
    try {
      const payload: UpdateTransitProfilePayload = {
        name: details.name,
        tagline: details.tagline,
        description: details.description,
        campaign_tax: details.campaign_tax,
      };

      if (details.cityIds && details.cityIds.length > 0) {
        payload.city = details.cityIds;
      }

      return await this.updateProfile(payload);
    } catch (error) {
      console.error("❌ Error updating transit agency details:", error);
      throw error;
    }
  },
};
