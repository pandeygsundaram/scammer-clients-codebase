import apiClient from "@/lib/api-client";

export interface WorkspaceSettings {
  custom_ad_pricing: number;
  // extend as needed
}

export const workspaceSettingsAPI = {
  /**
   * Fetch workspace settings.
   *
   * Returns null instead of throwing on 404 — the endpoint returns 404 when
   * no settings record has been created on the server yet.
   *
   * @param mediaType  Optional — pass "magazine" from the magazine workspace.
   */
  async get(mediaType?: string): Promise<WorkspaceSettings | null> {
    try {
      const res: any = await apiClient.get('/api/workspace/settings/', {
        params: mediaType ? { media_type: mediaType } : {}
      });
      return res;
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn("workspaceSettingsAPI.get — 404: no settings configured yet");
        return null;
      }
      console.warn("workspaceSettingsAPI.get — error:", error);
      return null;
    }
  },

  /**
   * Update custom ad pricing.
   * Returns null on 404 (record not found) instead of throwing.
   *
   * @param value      The new pricing value.
   * @param mediaType  Optional — pass "magazine" from the magazine workspace.
   */
  async update(value: number, mediaType?: string): Promise<WorkspaceSettings | null> {
    try {
      const res: any = await apiClient.patch('/api/workspace/settings/', 
        { custom_ad_pricing: value },
        { params: mediaType ? { media_type: mediaType } : {} }
      );
      return res;
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn("workspaceSettingsAPI.update — 404: settings record not found");
        return null;
      }
      console.warn("workspaceSettingsAPI.update — error:", error);
      return null;
    }
  },
};
