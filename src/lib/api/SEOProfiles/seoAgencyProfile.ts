// lib/api/SEOProfiles/seoAgencyProfile.ts

import { API_BASE_URL, getAuthToken } from "../config";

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

// ── Endpoint ──────────────────────────────────────────────────────────────────

const SEO_PROFILE_URL = `${API_BASE_URL}/api/seo/producer/agency-profile/`;

// ─────────────────────────────────────────────────────────────────────────────

export const seoAgencyProfileAPI = {

  // ── GET profile ──────────────────────────────────────────────────────────────
  getProfile: async function (): Promise<SEOAgencyProfile | null> {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Authentication required. Please log in again.");

      console.log(`📍 Fetching SEO agency profile: ${SEO_PROFILE_URL}`);

      const response = await fetch(SEO_PROFILE_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      console.log(`📡 SEO Agency Profile API status: ${response.status}`);

      if (response.status === 401) {
        throw new Error("Authentication failed. Please log in again.");
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log("📍 SEO Profile error response:", errorData);

        // No profile yet — same handling as newspaper agencyProfile
        if (
          response.status === 400 ||
          errorData?.errors?.agency?.[0] === "No agency found for this user"
        ) {
          console.log("ℹ️ No SEO agency profile exists yet — new user");
          return null;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: SEOAgencyProfileResponse = await response.json();
      console.log("📍 SEO Profile raw response:", result);

      if (result.data && result.data.id) {
        console.log(`✅ SEO profile loaded — Name: "${result.data.name}"`);
        return result.data;
      }

      // Handle array-wrapped response (some DRF views)
      const dataAsAny = result.data as any;
      if (Array.isArray(dataAsAny) && dataAsAny.length > 0 && dataAsAny[0].id) {
        return dataAsAny[0] as SEOAgencyProfile;
      }

      console.log("ℹ️ No profile data in response — treating as new user");
      return null;
    } catch (error) {
      console.error("❌ Error fetching SEO agency profile:", error);
      if (error instanceof Error && error.message.includes("Authentication")) {
        throw error;
      }
      // Same as newspaper: treat fetch errors as "no profile" → setup wizard shows
      return null;
    }
  },

  // ── CREATE / UPDATE — POST to same endpoint (mirrors newspaper updateProfile) ─
  saveProfile: async function (payload: SEOProfilePayload): Promise<SEOAgencyProfile> {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Authentication required. Please log in again.");

      // FormData so optional image upload works — same as newspaper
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

      console.log("📤 Saving SEO agency profile:", payload);

      const response = await fetch(SEO_PROFILE_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }, // No Content-Type — browser sets multipart boundary
        body: fd,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        console.error("❌ SEO profile save error:", err);
        throw new Error(err?.message || err?.detail || `HTTP ${response.status}`);
      }

      const result: SEOAgencyProfileResponse = await response.json();
      console.log("✅ SEO profile saved:", result);

      if (result.data) return result.data;
      throw new Error("No data returned from API");
    } catch (error) {
      console.error("❌ Error saving SEO agency profile:", error);
      throw error;
    }
  },

  // ── Convenience: update GST only (mirrors agencyProfile.updateGST) ───────────
  updateGST: async function (gstRate: number): Promise<SEOAgencyProfile> {
    return this.saveProfile({ campaign_tax: gstRate });
  },
};