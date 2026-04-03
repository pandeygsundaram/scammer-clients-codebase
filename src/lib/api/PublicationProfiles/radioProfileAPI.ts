// lib/api/PublicationProfiles/radioProfileAPI.ts - COMPLETE WITH DETAILED LOGGING
import apiClient from "../../api-client";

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
      const res = await apiClient.get('/api/radio/producer/agency-profile/', {
        params: { media_type: 'radio' }
      }) as any;
      const json = res.data || res;

      if (!json.status) {
        return null;
      }

      if (json.data) {
        return json.data;
      }

      return null;
    } catch (error: any) {
      console.error("❌ Error fetching radio profile:", error);
      
      const errorData = error.response?.data || {};
      
      if (errorData.errors?.agency?.[0] === "No agency found for this user") {
        return null;
      }
      
      if (error.response?.status === 400 || error.response?.status === 401) {
        return null;
      }
      
      return null;
    }
  },

  updateProfile: async function(payload: UpdateRadioProfilePayload): Promise<RadioProfile> {
    try {
      const bodyPayload = {
        ...payload,
        media_type: "radio"
      };

      const res = await apiClient.post('/api/radio/producer/agency-profile/', bodyPayload, {
        params: { media_type: 'radio' }
      }) as any;
      const json = res.data || res;

      if (json.data) {
        return json.data;
      }

      throw new Error("Failed to update profile - no data returned");
    } catch (error: any) {
      console.error("❌ Error updating radio profile:", error);
      const err = error.response?.data || {};
      throw new Error(err?.message || err?.detail || `Error: ${error.message}`);
    }
  },

  updateGST: async function(gstRate: number): Promise<RadioProfile> {
    try {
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

      return await this.updateProfile(payload);
    } catch (error) {
      console.error("❌ Error updating station details:", error);
      throw error;
    }
  },
};
