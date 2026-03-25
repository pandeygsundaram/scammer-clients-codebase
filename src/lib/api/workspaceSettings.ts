// lib/api/workspaceSettings.ts
// ─────────────────────────────────────────────────────────────────────────────
//
// FIX: The /api/workspace/settings/ endpoint returns 404 when no settings
// record exists yet. We treat 404 as "not configured" and return null
// instead of throwing, so the workspace page doesn't crash on first load.
// ─────────────────────────────────────────────────────────────────────────────

import { API_BASE_URL, getAuthToken } from "@/lib/api/config";

export interface WorkspaceSettings {
  custom_ad_pricing: number;
  // extend as needed
}

function buildUrl(base: string, mediaType?: string): string {
  if (!mediaType) return base;
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}media_type=${encodeURIComponent(mediaType)}`;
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
    const token = getAuthToken();
    const url = buildUrl(`${API_BASE_URL}/api/workspace/settings/`, mediaType);

    let res: Response;
    try {
      res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
    } catch (networkErr) {
      console.warn("workspaceSettingsAPI.get — network error:", networkErr);
      return null;
    }

    // 404 = record doesn't exist yet — treat as "not configured"
    if (res.status === 404) {
      console.warn("workspaceSettingsAPI.get — 404: no settings configured yet");
      return null;
    }

    if (!res.ok) {
      throw new Error(`Failed to fetch workspace settings: ${res.status}`);
    }

    return res.json();
  },

  /**
   * Update custom ad pricing.
   * Returns null on 404 (record not found) instead of throwing.
   *
   * @param value      The new pricing value.
   * @param mediaType  Optional — pass "magazine" from the magazine workspace.
   */
  async update(value: number, mediaType?: string): Promise<WorkspaceSettings | null> {
    const token = getAuthToken();
    const url = buildUrl(`${API_BASE_URL}/api/workspace/settings/`, mediaType);

    let res: Response;
    try {
      res = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ custom_ad_pricing: value }),
      });
    } catch (networkErr) {
      console.warn("workspaceSettingsAPI.update — network error:", networkErr);
      return null;
    }

    if (res.status === 404) {
      console.warn("workspaceSettingsAPI.update — 404: settings record not found");
      return null;
    }

    if (!res.ok) {
      throw new Error(`Failed to update workspace settings: ${res.status}`);
    }

    return res.json();
  },
};