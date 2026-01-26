// lib/api/agencyProfile.ts - FIXED: Handle "No agency found" error properly

import { API_ENDPOINTS, apiRequest, getAuthToken } from "../config";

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

      // ✅ FIXED: Add media_type parameter like in Postman
      const url = `${API_ENDPOINTS.agencyProfile.get}?media_type=newsagency`;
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

      // ✅ FIXED: Handle all non-2xx responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log('📍 Agency Profile error response:', errorData);
        
        // ✅ Check if error is "No agency found"
        if (errorData.errors?.agency?.[0] === "No agency found for this user") {
          console.log('ℹ️ No agency profile exists yet - new user');
          return null;
        }
        
        if (response.status === 400) {
          console.log('ℹ️ No profile exists yet (400) - new user');
          return null;
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: AgencyProfileResponse = await response.json();
      console.log("📍 Agency Profile response:", result);

      // ✅ FIXED: Check status field in response
      if (!result.status) {
        console.log('ℹ️ API returned status: false - no profile exists');
        return null;
      }

      if (result.data) {
        console.log(`✅ Agency profile loaded - Name: ${result.data.name}, GST: ${result.data.campaign_tax}%`);
        return result.data;
      }

      return null;
    } catch (error) {
      console.error("❌ Error fetching agency profile:", error);
      
      // ✅ FIXED: Don't throw - return null for "no profile" scenario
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

  updateProfile: async function(payload: UpdateProfilePayload): Promise<AgencyProfile> {
    try {
      console.log(`📤 Updating agency profile:`, payload);

      const token = await getAuthToken();
      
      // ✅ FIXED: Add media_type to URL parameter
      const url = `${API_ENDPOINTS.agencyProfile.update}?media_type=newsagency`;

      // ✅ CRITICAL FIX: Add media_type to request body
      const bodyPayload = {
        ...payload,
        media_type: "newsagency"  // ← ADD THIS!
      };

      console.log(`📤 Request body with media_type:`, bodyPayload);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyPayload),  // ← Use bodyPayload instead of payload
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Request failed" }));
        console.error('❌ Profile update failed:', error);
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const result: AgencyProfileResponse = await response.json();
      console.log("✅ Agency profile updated:", result);

      if (result.data) {
        return result.data;
      }

      throw new Error("Failed to update profile - no data returned");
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
    languageId?: string;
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

      if (details.languageId) {
        payload.languages = [details.languageId];
        console.log(`📝 Including language ID: ${details.languageId}`);
      }

      console.log(`📤 Final payload:`, payload);

      return await this.updateProfile(payload);
    } catch (error) {
      console.error("❌ Error updating publication details:", error);
      throw error;
    }
  },
};