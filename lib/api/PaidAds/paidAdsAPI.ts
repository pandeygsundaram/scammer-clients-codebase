// lib/api/PaidAds/paidAdsAPI.ts
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────

import { API_BASE_URL, getAuthToken } from "@/lib/api/config";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PaidAdsMetric {
  id: string;
  name: string;
}

export interface VolumeDiscount {
  id?: string;
  from_quantity: number;
  to_quantity: number;
  discount_percentage: string;
}

export interface EngagementMetric {
  id?: string;
  matrics: { id: string; name: string };
  base_price: string;
  min_order: number;
  volume_discount: VolumeDiscount[];
}

export interface PaidAd {
  id: string;
  category: { id: string; name: string };
  platform: { id: string; name: string };
  ad_format: { id: string; name: string };
  name: string;
  description: string;
  image: string | null;
  paid_ads_image: string[];
  base_price: string;
  tax: number;
  smart_bundling_enabled: boolean;
  engagement_matrics: EngagementMetric[];
  bundling_rules: any[];
  region: any[];
  is_active?: boolean;
  created_at?: string;
}

export interface LookupItem {
  id: string;
  name: string;
}

// ── Payload types ─────────────────────────────────────────────────────────────

export interface EngagementMetricInput {
  matrics_id: string;
  base_price: number;
  min_order: number;
  discounts: {
    from_quantity: number;
    to_quantity: number;
    discount_percentage: number;
  }[];
}

export interface CreatePaidAdPayload {
  category: string;
  platform: string;
  ad_format: string;
  name: string;
  description: string;
  base_price: number;
  tax: number;
  smart_bundling_enabled: boolean;
  engagement_metrics: EngagementMetricInput[];
  image?: File | null;
}

// ── Response envelope ─────────────────────────────────────────────────────────

interface ApiEnvelope<T> {
  status: boolean;
  message: string;
  data: T;
}

interface PaginatedEnvelope<T> {
  status: boolean;
  data: {
    results: T[];
    count: number;
    total_count: number;
  };
}

// ── Auth header — always await getAuthToken() ─────────────────────────────────

async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken();
  if (!token) throw new Error("Authentication required. Please log in again.");
  return { Authorization: `Bearer ${token}` };
}

const BASE = `${API_BASE_URL}/api/paid-ads`;

// ─────────────────────────────────────────────────────────────────────────────

export const paidAdsAPI = {

  // ── Metrics — real endpoint ──────────────────────────────────────────────────
  async getMetrics(): Promise<PaidAdsMetric[]> {
    const headers = await authHeaders();
    const res = await fetch(`${BASE}/paid-ad-metrics/?paginate=False`, {
      headers: { ...headers, "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Failed to fetch metrics: ${res.status}`);
    const json: PaginatedEnvelope<PaidAdsMetric> = await res.json();
    return json.data?.results ?? [];
  },

  // ── List all paid ads ────────────────────────────────────────────────────────
  async list(): Promise<PaidAd[]> {
    const headers = await authHeaders();
    const res = await fetch(`${BASE}/paid-ads/`, {
      headers: { ...headers, "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Failed to fetch paid ads: ${res.status}`);
    const json: PaginatedEnvelope<PaidAd> = await res.json();
    return json.data?.results ?? [];
  },

  // ── Derive unique categories from existing ads ────────────────────────────────
  // The backend has no separate /paid-ad-categories/ route.
  // We expose a helper that returns distinct values seen in the ads list.
  async getCategories(): Promise<LookupItem[]> {
    try {
      const ads = await this.list();
      const seen = new Map<string, string>();
      ads.forEach(a => { if (!seen.has(a.category.id)) seen.set(a.category.id, a.category.name); });
      return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
    } catch {
      return [];
    }
  },

  // ── Derive unique platforms from existing ads ─────────────────────────────────
  async getPlatforms(): Promise<LookupItem[]> {
    try {
      const ads = await this.list();
      const seen = new Map<string, string>();
      ads.forEach(a => { if (!seen.has(a.platform.id)) seen.set(a.platform.id, a.platform.name); });
      return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
    } catch {
      return [];
    }
  },

  // ── Derive unique ad formats from existing ads ────────────────────────────────
  async getAdFormats(): Promise<LookupItem[]> {
    try {
      const ads = await this.list();
      const seen = new Map<string, string>();
      ads.forEach(a => { if (!seen.has(a.ad_format.id)) seen.set(a.ad_format.id, a.ad_format.name); });
      return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
    } catch {
      return [];
    }
  },

  // ── Get single paid ad ────────────────────────────────────────────────────────
  async getById(id: string): Promise<PaidAd | null> {
    const headers = await authHeaders();
    const res = await fetch(`${BASE}/paid-ads/${id}/`, {
      headers: { ...headers, "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to fetch paid ad: ${res.status}`);
    const json: ApiEnvelope<PaidAd> = await res.json();
    return json.data;
  },

  // ── Create paid ad ────────────────────────────────────────────────────────────
  async create(payload: CreatePaidAdPayload): Promise<PaidAd> {
    const headers = await authHeaders();
    const fd = new FormData();

    fd.append("category",               payload.category);
    fd.append("platform",               payload.platform);
    fd.append("ad_format",              payload.ad_format);
    fd.append("name",                   payload.name);
    fd.append("description",            payload.description);
    fd.append("base_price",             String(payload.base_price));
    fd.append("tax",                    String(payload.tax));
    fd.append("smart_bundling_enabled", String(payload.smart_bundling_enabled));

    if (payload.image) fd.append("image", payload.image);

    payload.engagement_metrics.forEach((m, i) => {
      fd.append(`engagement_matrics[${i}][matrics]`,    m.matrics_id);
      fd.append(`engagement_matrics[${i}][base_price]`, String(m.base_price));
      fd.append(`engagement_matrics[${i}][min_order]`,  String(m.min_order));
      m.discounts.forEach((d, di) => {
        fd.append(`engagement_matrics[${i}][discount][${di}][from_quantity]`,       String(d.from_quantity));
        fd.append(`engagement_matrics[${i}][discount][${di}][to_quantity]`,         String(d.to_quantity));
        fd.append(`engagement_matrics[${i}][discount][${di}][discount_percentage]`, String(d.discount_percentage));
      });
    });

    // No Content-Type header — browser sets multipart boundary automatically
    const res = await fetch(`${BASE}/paid-ads/`, {
      method: "POST",
      headers,
      body: fd,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || err?.detail || `HTTP ${res.status}`);
    }

    const json: ApiEnvelope<PaidAd> = await res.json();
    return json.data;
  },

  // ── Update paid ad (PATCH) ────────────────────────────────────────────────────
  async update(id: string, payload: Partial<CreatePaidAdPayload>): Promise<PaidAd> {
    const headers = await authHeaders();
    const fd = new FormData();

    if (payload.category)                   fd.append("category",               payload.category);
    if (payload.platform)                   fd.append("platform",               payload.platform);
    if (payload.ad_format)                  fd.append("ad_format",              payload.ad_format);
    if (payload.name)                       fd.append("name",                   payload.name);
    if (payload.description != null)        fd.append("description",            payload.description);
    if (payload.base_price != null)         fd.append("base_price",             String(payload.base_price));
    if (payload.tax != null)                fd.append("tax",                    String(payload.tax));
    if (payload.smart_bundling_enabled != null)
      fd.append("smart_bundling_enabled",   String(payload.smart_bundling_enabled));
    if (payload.image)                      fd.append("image",                  payload.image);

    if (payload.engagement_metrics) {
      payload.engagement_metrics.forEach((m, i) => {
        fd.append(`engagement_matrics[${i}][matrics]`,    m.matrics_id);
        fd.append(`engagement_matrics[${i}][base_price]`, String(m.base_price));
        fd.append(`engagement_matrics[${i}][min_order]`,  String(m.min_order));
        m.discounts.forEach((d, di) => {
          fd.append(`engagement_matrics[${i}][discount][${di}][from_quantity]`,       String(d.from_quantity));
          fd.append(`engagement_matrics[${i}][discount][${di}][to_quantity]`,         String(d.to_quantity));
          fd.append(`engagement_matrics[${i}][discount][${di}][discount_percentage]`, String(d.discount_percentage));
        });
      });
    }

    const res = await fetch(`${BASE}/paid-ads/${id}/`, {
      method: "PATCH",
      headers,
      body: fd,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || err?.detail || `HTTP ${res.status}`);
    }
    const json: ApiEnvelope<PaidAd> = await res.json();
    return json.data;
  },

  // ── Delete ────────────────────────────────────────────────────────────────────
  async delete(id: string): Promise<void> {
    const headers = await authHeaders();
    const res = await fetch(`${BASE}/paid-ads/${id}/`, {
      method: "DELETE",
      headers,
    });
    if (!res.ok) throw new Error(`Failed to delete paid ad: ${res.status}`);
  },

  // ── Toggle active ─────────────────────────────────────────────────────────────
  async toggleActive(id: string, isActive: boolean): Promise<void> {
    const headers = await authHeaders();
    const fd = new FormData();
    fd.append("is_active", String(isActive));
    const res = await fetch(`${BASE}/paid-ads/${id}/`, {
      method: "PATCH",
      headers,
      body: fd,
    });
    if (!res.ok) throw new Error(`Failed to toggle paid ad: ${res.status}`);
  },
};