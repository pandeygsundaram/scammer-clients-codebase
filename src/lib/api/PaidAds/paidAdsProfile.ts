// lib/api/PaidAds/paidAdsProfile.ts
import apiClient from "@/lib/api-client";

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
      console.log("📍 Fetching paid-ads profile...");
      const res: any = await apiClient.get('/api/paid-ads/producer/agency-profile/');
      
      const result = res.data || res;

      if (result.data && result.data.id) {
        console.log(`✅ Paid-ads profile loaded — Name: "${result.data.name}"`);
        return result.data;
      }

      console.log("ℹ️ No profile data in response — treating as new user");
      return null;
    } catch (error: any) {
      console.error("❌ Error fetching paid-ads profile:", error);
      
      if (error.response?.status === 401) {
        throw new Error("Authentication failed. Please log in again.");
      }
      
      if (error.response?.status === 400 || error.response?.status === 404) {
        console.log("ℹ️ No paid-ads profile exists yet — new user");
        return null;
      }

      console.log('ℹ️ Treating error as "no profile exists"');
      return null;
    }
  },

  /**
   * POST /api/paid-ads/producer/agency-profile/
   * Create or update the paid-ads agency profile.
   */
  updateProfile: async (payload: UpdatePaidAdsProfilePayload): Promise<PaidAdsProfile> => {
    try {
      console.log("📤 Updating paid-ads profile...");

      let body: FormData | UpdatePaidAdsProfilePayload;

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
        if (payload.campaign_tax !== undefined) fd.append("campaign_tax", String(payload.campaign_tax ?? ""));

        body = fd;
      } else {
        body = payload;
      }

      const res: any = await apiClient.post('/api/paid-ads/producer/agency-profile/', body);
      const result = res.data || res;

      if (result.data) return result.data;
      throw new Error("Failed to update profile — no data returned");
    } catch (error: any) {
      console.error("❌ Error updating paid-ads profile:", error);
      throw error;
    }
  },
};
