// lib/api/PublicationProfiles/agencyProfile.ts
import apiClient from "../../api-client";

export interface Language {
  id: string;
  name: string;
}

export type MediaType = "newsagency" | "magazine";
export interface CityItem {
  id: string;
  name: string;
  is_custom?: boolean;
}

export interface LocationItem {
  id: string;
  name: string;
  cities?: CityItem[];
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
  custom_city?: string | null;
  booking_deadline: number;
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
  image?: string | File;
  media_type?: string; // ✅ required so backend saves to the correct profile
  state?: string[];
  city?: string[];
  custom_city?: string;
  booking_deadline?: number;
}

export const agencyProfileAPI = {
  getStates: async function (): Promise<LocationItem[]> {
    try {
      const res = (await apiClient.get(
        "/api/hoarding/state-list/?paginate=false",
      )) as any;
      const json = res.data || res;

      return json?.data?.results || json?.results || [];
    } catch (error) {
      console.error("Error fetching states:", error);
      return [];
    }
  },
  getProfile: async function (
    mediaType: MediaType = "newsagency",
  ): Promise<AgencyProfile | null> {
    try {
      const res = (await apiClient.get("/api/newspaper/agency-profile/", {
        params: { media_type: mediaType },
      })) as any;
      const json = res;

      // ✅ Return data whenever it has an id — don't block on name being empty
      if (json.data && json.data.id) {
        return json.data;
      }

      // Handle array-wrapped data (some Django REST views return arrays)
      const dataAsAny = json.data as any;
      if (Array.isArray(dataAsAny) && dataAsAny.length > 0 && dataAsAny[0].id) {
        return dataAsAny[0] as AgencyProfile;
      }

      return null;
    } catch (error: any) {
      console.error("❌ Error fetching agency profile:", error);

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

  updateProfile: async function (
    payload: UpdateProfilePayload,
    mediaType: MediaType = "newsagency",
  ): Promise<AgencyProfile> {
    try {
      // ✅ KEY FIX: Send media_type inside the request body.
      const bodyPayload: UpdateProfilePayload = {
        ...payload,
        media_type: mediaType,
      };

      const formData = new FormData();
      Object.entries(bodyPayload).forEach(([key, value]) => {
        if (value instanceof File) {
          formData.append(key, value);
        } else if (Array.isArray(value)) {
          value.forEach((v, index) => {
            if (v !== undefined && v !== null && String(v).trim() !== "") {
              formData.append(`${key}[${index}]`, String(v));
            }
          });
        } else if (
          key === "custom_city" &&
          value !== undefined &&
          value !== null
        ) {
          // Send an empty value too, so switching from "Other" to a regular city
          // clears any previously saved custom city.
          formData.append(key, String(value));
        } else if (
          value !== undefined &&
          value !== null &&
          String(value).trim() !== ""
        ) {
          formData.append(key, String(value));
        }
      });

      const res = (await apiClient.post(
        "/api/newspaper/agency-profile/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      )) as any;
      const json = res;

      if (json.data) return json.data;
      throw new Error("Failed to update profile - no data returned");
    } catch (error: any) {
      console.error("❌ Error updating agency profile:", error);
      const err = error.response?.data || {};
      throw new Error(err?.message || err?.detail || `Error: ${error.message}`);
    }
  },

  updateGST: async function (
    gstRate: number,
    mediaType: MediaType = "newsagency",
  ): Promise<AgencyProfile> {
    try {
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
      customCity?: string;
    },
    mediaType: MediaType = "newsagency",
  ): Promise<AgencyProfile> {
    try {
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
      }
      if (details.stateIds?.length) {
        payload.state = details.stateIds || [];
      }
      if (details.cityIds?.length) {
        payload.city = details.cityIds || [];
      }
      payload.custom_city = details.customCity?.trim() || "";

      return await this.updateProfile(payload, mediaType);
    } catch (error) {
      console.error("❌ Error updating publication details:", error);
      throw error;
    }
  },
};
