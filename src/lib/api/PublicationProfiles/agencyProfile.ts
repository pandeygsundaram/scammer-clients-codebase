// lib/api/PublicationProfiles/agencyProfile.ts

import { API_ENDPOINTS, getAuthToken } from "../config";

export interface Language {
  id: string;
  name: string;
}

export type MediaType = "newsagency" | "magazine";
export interface LocationItem {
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
state?: LocationItem[];
  city?: LocationItem[];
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
  media_type?: string; // ✅ required so backend saves to the correct profile
state?: string[];
city?: string[];
}

export const agencyProfileAPI = {
  getStates: async function (): Promise<LocationItem[]> {
  try {
    const token = await getAuthToken();

   const response = await fetch(API_ENDPOINTS.locations.states, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch states");

    const data = await response.json();

    return data?.data?.results || [];
  } catch (error) {
    console.error("Error fetching states:", error);
    return [];
  }
},
getCities: async function (): Promise<LocationItem[]> {
  try {
    const token = await getAuthToken();

    const response = await fetch(API_ENDPOINTS.locations.cities, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch cities");

    const data = await response.json();

    return data?.data?.results || data?.results || data?.data || [];
  } catch (error) {
    console.error("Error fetching cities:", error);
    return [];
  }
},
  getProfile: async function (
    mediaType: MediaType = "newsagency"
  ): Promise<AgencyProfile | null> {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const url = `${API_ENDPOINTS.agencyProfile.get}?media_type=${mediaType}`;
      console.log(`📍 Fetching agency profile: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`📡 Agency Profile API status: ${response.status}`);

      if (response.status === 401) {
        throw new Error("Authentication failed. Please log in again.");
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log("📍 Agency Profile error response:", errorData);

        if (errorData.errors?.agency?.[0] === "No agency found for this user") {
          console.log("ℹ️ No agency profile exists yet - new user");
          return null;
        }

        if (response.status === 400) {
          console.log("ℹ️ No profile exists yet (400) - new user");
          return null;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: AgencyProfileResponse = await response.json();
      console.log("📍 Agency Profile raw response:", result);

      // ✅ Return data whenever it has an id — don't block on name being empty
      // or on result.status being false (some backends behave this way for magazine)
      if (result.data && result.data.id) {
        console.log(
          `✅ Agency profile loaded — Name: "${result.data.name}", media_type: ${result.data.media_type}, GST: ${result.data.campaign_tax}%`
        );
        return result.data;
      }

      // Handle array-wrapped data (some Django REST views return arrays)
      const dataAsAny = result.data as any;
      if (Array.isArray(dataAsAny) && dataAsAny.length > 0 && dataAsAny[0].id) {
        console.log("✅ Agency profile loaded from array response");
        return dataAsAny[0] as AgencyProfile;
      }

      console.log("ℹ️ No profile data in response — treating as new user");
      return null;
    } catch (error) {
      console.error("❌ Error fetching agency profile:", error);

      if (error instanceof Error && error.message.includes("Authentication")) {
        throw error;
      }

      console.log('ℹ️ Treating error as "no profile exists"');
      return null;
    }
  },

  updateProfile: async function (
    payload: UpdateProfilePayload,
    mediaType: MediaType = "newsagency"
  ): Promise<AgencyProfile> {
    try {
      const token = await getAuthToken();
      const url = `${API_ENDPOINTS.agencyProfile.update}?media_type=${mediaType}`;

      // ✅ KEY FIX: Send media_type inside the request body.
      // The Django backend ignores the ?media_type= query param on POST and
      // always updates the default (newsagency) profile. Including it in the
      // body tells Django which profile to actually update.
      const bodyPayload: UpdateProfilePayload = {
        ...payload,
        media_type: mediaType,
      };

      console.log("📤 FINAL URL:", url);
      console.log("📤 FINAL BODY:", bodyPayload);
      const formData = new FormData();

Object.entries(bodyPayload).forEach(([key, value]) => {
  if (Array.isArray(value)) {
    value.forEach((v, index) => {
      formData.append(`${key}[${index}]`, v);
    });
  } else if (value !== undefined && value !== null) {
    formData.append(key, String(value));
  }
});

const response = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

      if (!response.ok) {
        const error = await response.text();
        console.error("❌ RAW API ERROR:", error);
        throw new Error(error || `HTTP ${response.status}`);
      }

      const result: AgencyProfileResponse = await response.json();
      console.log("📍 Update profile response:", result);

      if (result.data) return result.data;
      throw new Error("Failed to update profile - no data returned");
    } catch (error) {
      console.error("❌ Error updating agency profile:", error);
      throw error;
    }
  },

  updateGST: async function (
    gstRate: number,
    mediaType: MediaType = "newsagency"
  ): Promise<AgencyProfile> {
    try {
      console.log(`📤 Updating GST rate to: ${gstRate}%`);
      return await this.updateProfile({ campaign_tax: gstRate }, mediaType);
    } catch (error) {
      console.error("❌ Error updating GST rate:", error);
      throw error;
    }
  },

  updatePublicationDetails: async function (
    details: {
      name: string;
      description: string;
      circulation: string;
      readership: string;
      schedule: string;
      estd_year: string;
      languageId?: string;
      stateIds?: string[];
    cityIds?: string[];
    },
    mediaType: MediaType = "newsagency"
  ): Promise<AgencyProfile> {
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
      if (details.stateIds?.length) {
payload.state = details.stateIds || [];

}

if (details.cityIds?.length) {
payload.city = details.cityIds || [];
}

      return await this.updateProfile(payload, mediaType);
    } catch (error) {
      console.error("❌ Error updating publication details:", error);
      throw error;
    }
  },
};