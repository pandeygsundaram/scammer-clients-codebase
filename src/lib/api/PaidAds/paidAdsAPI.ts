// lib/api/PaidAds/paidAdsAPI.ts
import apiClient from "@/lib/api-client";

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

// ─────────────────────────────────────────────────────────────────────────────

export const paidAdsAPI = {

  // ── Metrics — real endpoint ──────────────────────────────────────────────────
  async getMetrics(): Promise<PaidAdsMetric[]> {
    try {
      const res = await apiClient.get('/api/paid-ads/paid-ad-metrics/', {
        params: { paginate: 'False' }
      }) as any;
      const data = res.data || res;
      return data?.results || [];
    } catch (error) {
      console.error('❌ Error fetching metrics:', error);
      throw error;
    }
  },

  // ── List all paid ads ────────────────────────────────────────────────────────
  async list(): Promise<PaidAd[]> {
    try {
      const res = await apiClient.get('/api/paid-ads/paid-ads/') as any;
      const data = res.data || res;
      return data?.results || [];
    } catch (error) {
      console.error('❌ Error fetching paid ads:', error);
      throw error;
    }
  },

  // ── Helpers for lookups derived from existing ads ─────────────────────────────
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
    try {
      const res = await apiClient.get(`/api/paid-ads/paid-ads/${id}/`) as any;
      const data = res.data || res;
      return data;
    } catch (error: any) {
      if (error.response?.status === 404) return null;
      console.error(`❌ Error fetching paid ad ${id}:`, error);
      throw error;
    }
  },

  // ── Create paid ad (FormData) ─────────────────────────────────────────────────
  async create(payload: CreatePaidAdPayload): Promise<PaidAd> {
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

    const res = await apiClient.post('/api/paid-ads/paid-ads/', fd) as any;
    return res.data || res;
  },

  // ── Update paid ad (PATCH) ────────────────────────────────────────────────────
  async update(id: string, payload: Partial<CreatePaidAdPayload>): Promise<PaidAd> {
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

    const res = await apiClient.patch(`/api/paid-ads/paid-ads/${id}/`, fd) as any;
    return res.data || res;
  },

  // ── Delete ────────────────────────────────────────────────────────────────────
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/paid-ads/paid-ads/${id}/`);
  },

  // ── Toggle active ─────────────────────────────────────────────────────────────
  async toggleActive(id: string, isActive: boolean): Promise<void> {
    const fd = new FormData();
    fd.append("is_active", String(isActive));
    await apiClient.patch(`/api/paid-ads/paid-ads/${id}/`, fd);
  },
};
