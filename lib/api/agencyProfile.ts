// lib/api/agencyProfile.ts - FIXED: Remove media_type param from GET

import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

export interface Language {
  id: string;
  name: string;
}

export interface AgencyProfile {
  id: string;
  name: string;
  description: string;
  circulation: string;
  readership: string;
  editions: number;
  is_active: boolean;
  image: string | null;
  media_type: string | null;
  schedule: string;
  campaign_tax: number;
  languages: Language[];
  estd_year: string | null;
}

export interface AgencyProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: AgencyProfile;
}

export interface UpdateProfilePayload {
  name?: string;
  description?: string;
  circulation?: string;
  readership?: string;
  schedule?: string;
  estd_year?: string | null;
  campaign_tax?: number;
  languages?: string[];
  image?: string;
}

export const agencyProfileAPI = {
  getProfile: async function(): Promise<AgencyProfile | null> {
    try {
      const token = await getAuthToken();

      if (!token) {
        console.error("❌ No authentication token found");
        throw new Error("Authentication required. Please log in again.");
      }

      console.log("🔍 Fetching agency profile from API...");

      // FIXED: Remove media_type param - use base endpoint only
      const url = API_ENDPOINTS.agencyProfile.get;
      console.log(`📍 URL: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`📡 Agency Profile API status: ${response.status}`);

      if (response.status === 401) {
        console.error(`❌ HTTP 401 - Unauthorized`);
        throw new Error("Authentication failed. Please log in again.");
      }

      if (response.status === 400) {
        console.log('ℹ️ No profile exists yet (400) - new user');
        return null;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: AgencyProfileResponse = await response.json();
      console.log("📍 Agency Profile response:", result);

      if (result.data) {
        console.log(`✅ Agency profile loaded - Name: ${result.data.name}, GST: ${result.data.campaign_tax}%`);
        return result.data;
      }

      return null;
    } catch (error) {
      console.error("❌ Error fetching agency profile:", error);
      throw error;
    }
  },

  updateProfile: async function(payload: UpdateProfilePayload): Promise<AgencyProfile> {
    try {
      console.log(`📤 Updating agency profile:`, payload);

      // Keep media_type param for POST/update if needed by backend
      const response: AgencyProfileResponse = await apiRequest(
        API_ENDPOINTS.agencyProfile.update,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      console.log("✅ Agency profile updated:", response);

      if (response.data) {
        return response.data;
      }

      throw new Error("Failed to update profile");
    } catch (error) {
      console.error("❌ Error updating agency profile:", error);
      throw error;
    }
  },

  updateGST: async function(gstRate: number): Promise<AgencyProfile> {
    try {
      console.log(`📤 Updating GST rate to: ${gstRate}%`);

      return await this.updateProfile({
        campaign_tax: gstRate,
      });
    } catch (error) {
      console.error("❌ Error updating GST rate:", error);
      throw error;
    }
  },

  updatePublicationDetails: async function(details: {
    name: string;
    description: string;
    circulation: string;
    readership: string;
    schedule: string;
    estd_year: string;
    language?: string;
  }): Promise<AgencyProfile> {
    try {
      console.log(`📤 Updating publication details:`, details);

      const payload: UpdateProfilePayload = {
        name: details.name,
        description: details.description,
        circulation: details.circulation,
        readership: details.readership,
        schedule: details.schedule,
        estd_year: details.estd_year || null,
      };

      if (details.language) {
        payload.languages = [details.language];
        console.log(`📝 Including language: ${details.language}`);
      }

      console.log(`📤 Final payload:`, payload);

      return await this.updateProfile(payload);
    } catch (error) {
      console.error("❌ Error updating publication details:", error);
      throw error;
    }
  },
};
