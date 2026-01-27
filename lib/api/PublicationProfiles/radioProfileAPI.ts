// lib/api/radioProfile.ts - COMPLETE WITH DETAILED LOGGING

import { API_ENDPOINTS, getAuthToken } from "../config";

export interface City {
  id: string;
  name: string;
}

export interface Language {
  id: string;
  name: string;
}

export interface RadioProfile {
  id: string;
  name: string;
  frequency: string;
  city: City;
  primary_language: Language;
  is_active: boolean;
  station_type: string;
  media_type: string;
  total_listeners: string;
  description: string;
  image: string | null;
  campaign_tax: number | null;
  min_duration: number;
}

export interface RadioProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: RadioProfile;
}

export interface UpdateRadioProfilePayload {
  name?: string;
  frequency?: string;
  city?: string;
  primary_language?: string;
  station_type?: string;
  total_listeners?: string;
  description?: string;
  campaign_tax?: number;
  min_duration?: number;
  image?: string;
}

export const radioProfileAPI = {
  getProfile: async function(): Promise<RadioProfile | null> {
    try {
      const token = await getAuthToken();

      if (!token) {
        console.error("❌ No authentication token found");
        throw new Error("Authentication required. Please log in again.");
      }

      console.log("🔍 Fetching radio profile from API...");

      const url = `${API_ENDPOINTS.radio.profile.get}?media_type=radio`;
      console.log(`📍 URL: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`📡 Radio Profile API status: ${response.status}`);

      if (response.status === 401) {
        console.error(`❌ HTTP 401 - Unauthorized`);
        throw new Error("Authentication failed. Please log in again.");
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log('📍 Radio Profile error response:', errorData);
        
        if (errorData.errors?.agency?.[0] === "No agency found for this user") {
          console.log('ℹ️ No radio profile exists yet - new user');
          return null;
        }
        
        if (response.status === 400) {
          console.log('ℹ️ No profile exists yet (400) - new user');
          return null;
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: RadioProfileResponse = await response.json();
      
      // ✅ Detailed logging
      console.log("📍 ========== RADIO PROFILE RESPONSE ==========");
      console.log("📍 Status Code:", result.status_code);
      console.log("📍 Status:", result.status);
      console.log("📍 Message:", result.message);
      console.log("📍 Profile ID:", result.data?.id);
      console.log("📍 Profile Name:", result.data?.name);
      console.log("📍 Media Type:", result.data?.media_type);
      console.log("📍 Is Active:", result.data?.is_active);
      console.log("📍 Frequency:", result.data?.frequency);
      console.log("📍 City:", result.data?.city?.name);
      console.log("📍 Language:", result.data?.primary_language?.name);
      console.log("📍 ==============================================");

      if (!result.status) {
        console.log('ℹ️ API returned status: false - no profile exists');
        return null;
      }

      if (result.data) {
        console.log(`✅ Radio profile loaded successfully`);
        console.log(`✅ Using media ID: ${result.data.id} for ad format operations`);
        return result.data;
      }

      return null;
    } catch (error) {
      console.error("❌ Error fetching radio profile:", error);
      
      if (error instanceof Error) {
        if (error.message.includes('Authentication')) {
          throw error;
        }
        console.log('ℹ️ Treating error as "no profile exists"');
        return null;
      }
      
      return null;
    }
  },

  updateProfile: async function(payload: UpdateRadioProfilePayload): Promise<RadioProfile> {
    try {
      console.log(`📤 Updating radio profile:`, payload);

      const token = await getAuthToken();
      
      const url = `${API_ENDPOINTS.radio.profile.update}?media_type=radio`;

      const bodyPayload = {
        ...payload,
        media_type: "radio"
      };

      console.log(`📤 Request body with media_type:`, bodyPayload);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyPayload),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Request failed" }));
        console.error('❌ Profile update failed:', error);
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const result: RadioProfileResponse = await response.json();
      console.log("✅ Radio profile updated:", result);

      if (result.data) {
        return result.data;
      }

      throw new Error("Failed to update profile - no data returned");
    } catch (error) {
      console.error("❌ Error updating radio profile:", error);
      throw error;
    }
  },

  updateGST: async function(gstRate: number): Promise<RadioProfile> {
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

  updateStationDetails: async function(details: {
    name: string;
    frequency: string;
    city: string;
    primary_language: string;
    station_type: string;
    total_listeners: string;
    description: string;
    min_duration: number;
  }): Promise<RadioProfile> {
    try {
      console.log(`📤 Updating station details:`, details);

      const payload: UpdateRadioProfilePayload = {
        name: details.name,
        frequency: details.frequency,
        city: details.city,
        primary_language: details.primary_language,
        station_type: details.station_type,
        total_listeners: details.total_listeners,
        description: details.description,
        min_duration: details.min_duration,
      };

      console.log(`📤 Final payload:`, payload);

      return await this.updateProfile(payload);
    } catch (error) {
      console.error("❌ Error updating station details:", error);
      throw error;
    }
  },
};