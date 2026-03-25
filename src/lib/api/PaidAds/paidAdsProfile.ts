// lib/api/PaidAds/paidAdsProfile.ts

import { API_ENDPOINTS, getAuthToken } from "../config";

export interface PaidAdsProfile {
  id: string;
  name: string;
  description: string;
  image: string | null;
  campaign_tax: number | null;
  is_active: boolean;
}

export interface PaidAdsProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: PaidAdsProfile;
}

export interface UpdatePaidAdsProfilePayload {
  name?: string;
  description?: string;
  image?: string | null;
  campaign_tax?: number | null;
}

export const paidAdsProfileAPI = {
  /**
   * GET /api/paid-ads/producer/agency-profile/
   * Returns null when no profile exists yet (new user).
   */
  getProfile: async (): Promise<PaidAdsProfile | null> => {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Authentication required. Please log in again.");

      const url = `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL || ""}/api/paid-ads/producer/agency-profile/`;
      console.log("📍 Fetching paid-ads profile:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      console.log(`📡 Paid Ads Profile API status: ${response.status}`);

      if (response.status === 401) throw new Error("Authentication failed. Please log in again.");

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log("📍 Paid Ads Profile error response:", errorData);

        if (response.status === 400 || response.status === 404) {
          console.log("ℹ️ No paid-ads profile exists yet — new user");
          return null;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: PaidAdsProfileResponse = await response.json();
      console.log("📍 Paid Ads Profile raw response:", result);

      if (result.data && result.data.id) {
        console.log(`✅ Paid-ads profile loaded — Name: "${result.data.name}"`);
        return result.data;
      }

      console.log("ℹ️ No profile data in response — treating as new user");
      return null;
    } catch (error) {
      console.error("❌ Error fetching paid-ads profile:", error);
      if (error instanceof Error && error.message.includes("Authentication")) throw error;
      console.log('ℹ️ Treating error as "no profile exists"');
      return null;
    }
  },

  /**
   * POST /api/paid-ads/producer/agency-profile/
   * Create or update the paid-ads agency profile.
   * Uses FormData when an image (base64) is included so Django sees it as a file upload.
   */
  updateProfile: async (payload: UpdatePaidAdsProfilePayload): Promise<PaidAdsProfile> => {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Authentication required.");

      const url = `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL || ""}/api/paid-ads/producer/agency-profile/`;
      console.log("📤 Updating paid-ads profile:", url);

      let body: FormData | string;
      const headers: Record<string, string> = { Authorization: `Bearer ${token}` };

      if (payload.image && payload.image.startsWith("data:")) {
        // Convert base64 data-URL → Blob → append to FormData
        const [meta, b64] = payload.image.split(",");
        const mimeMatch   = meta.match(/:(.*?);/);
        const mime        = mimeMatch ? mimeMatch[1] : "image/jpeg";
        const bytes       = atob(b64);
        const arr         = new Uint8Array(bytes.length);
        for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
        const blob = new Blob([arr], { type: mime });

        const ext = mime.split("/")[1] || "jpg";
        const fd  = new FormData();
        fd.append("image", blob, `logo.${ext}`);
        if (payload.name        !== undefined) fd.append("name",        payload.name ?? "");
        if (payload.description !== undefined) fd.append("description", payload.description ?? "");

        body    = fd;
        // Do NOT set Content-Type — browser sets multipart/form-data + boundary automatically
      } else if (payload.image === null) {
        // Explicitly clearing the image — send as JSON with null
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(payload);
      } else {
        // Text-only update (no image change)
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(payload);
      }

      const response = await fetch(url, { method: "POST", headers, body });

      if (!response.ok) {
        const error = await response.text();
        console.error("❌ Paid Ads Profile update error:", error);
        throw new Error(error || `HTTP ${response.status}`);
      }

      const result: PaidAdsProfileResponse = await response.json();
      console.log("📍 Paid Ads Profile update response:", result);

      if (result.data) return result.data;
      throw new Error("Failed to update profile — no data returned");
    } catch (error) {
      console.error("❌ Error updating paid-ads profile:", error);
      throw error;
    }
  },
};