// lib/api/PublicationProfiles/transitAgencyProfile.ts - TRANSIT AGENCY API

import { API_ENDPOINTS, getAuthToken } from "../config";
import { 
  TransitAgencyProfile, 
  TransitAgencyProfileResponse,
  UpdateTransitProfilePayload 
} from "@/types/transitMedia";

export const transitAgencyProfileAPI = {
  getProfile: async function(): Promise<TransitAgencyProfile | null> {
    try {
      const token = await getAuthToken();

      if (!token) {
        console.error("❌ No authentication token found");
        throw new Error("Authentication required. Please log in again.");
      }

      console.log("🔍 Fetching transit agency profile from API...");

      const url = API_ENDPOINTS.transitMedia.profile.get;
      console.log(`📍 URL: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`📡 Transit Agency Profile API status: ${response.status}`);

      if (response.status === 401) {
        console.error(`❌ HTTP 401 - Unauthorized`);
        throw new Error("Authentication failed. Please log in again.");
      }

      // Handle all non-2xx responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log('📍 Transit Agency Profile error response:', errorData);
        
        // Check if error is "No agency found"
        if (errorData.errors?.agency?.[0] === "No agency found for this user") {
          console.log('ℹ️ No transit agency profile exists yet - new user');
          return null;
        }
        
        if (response.status === 400) {
          console.log('ℹ️ No profile exists yet (400) - new user');
          return null;
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: TransitAgencyProfileResponse = await response.json();
      console.log("📍 Transit Agency Profile response:", result);

      // Check status field in response
      if (!result.status) {
        console.log('ℹ️ API returned status: false - no profile exists');
        return null;
      }

      if (result.data) {
        console.log(`✅ Transit agency profile loaded - Name: ${result.data.name}, GST: ${result.data.campaign_tax}%`);
        return result.data;
      }

      return null;
    } catch (error) {
      console.error("❌ Error fetching transit agency profile:", error);
      
      // Don't throw - return null for "no profile" scenario
      if (error instanceof Error) {
        if (error.message.includes('Authentication')) {
          throw error; // Re-throw auth errors
        }
        // For other errors, assume no profile exists
        console.log('ℹ️ Treating error as "no profile exists"');
        return null;
      }
      
      return null;
    }
  },

  updateProfile: async function(payload: UpdateTransitProfilePayload): Promise<TransitAgencyProfile> {
    try {
      console.log(`📤 Updating transit agency profile:`, payload);

      const token = await getAuthToken();
      const url = API_ENDPOINTS.transitMedia.profile.update;

      console.log(`📤 Request body:`, payload);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Request failed" }));
        console.error('❌ Profile update failed:', error);
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const result: TransitAgencyProfileResponse = await response.json();
      console.log("✅ Transit agency profile updated:", result);

      if (result.data) {
        return result.data;
      }

      throw new Error("Failed to update profile - no data returned");
    } catch (error) {
      console.error("❌ Error updating transit agency profile:", error);
      throw error;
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
      console.log(`📤 Updating transit agency details:`, details);

      const payload: UpdateTransitProfilePayload = {
        name: details.name,
        tagline: details.tagline,
        description: details.description,
        campaign_tax: details.campaign_tax,
      };

      if (details.cityIds && details.cityIds.length > 0) {
        payload.city = details.cityIds;
        console.log(`📝 Including city IDs:`, details.cityIds);
      }

      console.log(`📤 Final payload:`, payload);

      return await this.updateProfile(payload);
    } catch (error) {
      console.error("❌ Error updating transit agency details:", error);
      throw error;
    }
  },
};