// lib/api/SEOProfiles/seoAgencyProfile.ts
import apiClient from "@/lib/api-client";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SEOTags {
  seo?: boolean;
  marketing?: boolean;
  [key: string]: boolean | undefined;
}

export interface SEOAgencyProfile {
  id: string;
  name: string;
  description: string;
  tags: SEOTags;
  campaign_tax: number;
  image: string | null;
  is_active: boolean;
}

export interface SEOAgencyProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: SEOAgencyProfile;
}

export interface SEOProfilePayload {
  name?: string;
  description?: string;
  tags?: SEOTags;
  campaign_tax?: number;
  is_active?: boolean;
  image?: File | null;
}

// ─────────────────────────────────────────────────────────────────────────────

export const seoAgencyProfileAPI = {

  // ── GET profile ──────────────────────────────────────────────────────────────
  getProfile: async function (): Promise<SEOAgencyProfile | null> {
    try {
      const res = await apiClient.get('/api/seo/producer/agency-profile/') as any;
      const json = res.data || res;
      
      if (json.data && json.data.id) {
        return json.data;
      }

      // Handle array-wrapped response (some DRF views)
      const dataAsAny = json.data as any;
      if (Array.isArray(dataAsAny) && dataAsAny.length > 0 && dataAsAny[0].id) {
        return dataAsAny[0] as SEOAgencyProfile;
      }

      return null;
    } catch (error: any) {
      console.error("❌ Error fetching SEO agency profile:", error);
      
      const errorData = error.response?.data || {};
      // No profile yet — same handling as newspaper agencyProfile
      if (
        error.response?.status === 400 ||
        errorData?.errors?.agency?.[0] === "No agency found for this user"
      ) {
        return null;
      }
      
      if (error.response?.status === 401) {
        throw new Error("Authentication failed. Please log in again.");
      }
      
      return null;
    }
  },

  // ── CREATE / UPDATE — POST to same endpoint (mirrors newspaper updateProfile) ─
  saveProfile: async function (payload: SEOProfilePayload): Promise<SEOAgencyProfile> {
    try {
      const fd = new FormData();

      if (payload.name         !== undefined) fd.append("name",         payload.name);
      if (payload.description  !== undefined) fd.append("description",  payload.description);
      if (payload.campaign_tax !== undefined) fd.append("campaign_tax", String(payload.campaign_tax));
      if (payload.is_active    !== undefined) fd.append("is_active",    String(payload.is_active));
      if (payload.image)                       fd.append("image",        payload.image);

      // Tags as JSON string — API expects { "seo": true, "marketing": true }
      if (payload.tags !== undefined) {
        fd.append("tags", JSON.stringify(payload.tags));
      }

      const res = await apiClient.post('/api/seo/producer/agency-profile/', fd) as any;
      const json = res.data || res;

      if (json.data) return json.data;
      throw new Error("No data returned from API");
    } catch (error: any) {
      console.error("❌ Error saving SEO agency profile:", error);
      const err = error.response?.data || {};
      throw new Error(err?.message || err?.detail || `Error: ${error.message}`);
    }
  },

  // ── Convenience: update GST only (mirrors agencyProfile.updateGST) ───────────
  updateGST: async function (gstRate: number): Promise<SEOAgencyProfile> {
    return this.saveProfile({ campaign_tax: gstRate });
  },
};
