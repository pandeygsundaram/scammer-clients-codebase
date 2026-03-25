// lib/api/socialMediaListing.ts

import { getAuthToken } from "./config";

const BASE = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SMPlatform {
  id: string;
  name: string;
  code: string;
}

export interface SMSocialMedia {
  id: string;
  name: string;
  code: string;
}

export interface SMAgencyPlatform {
  id: string;
  socialmedia: SMSocialMedia;
  total_views: string | null;
  extra_fields: Record<string, string | number>;
}

export interface SMAgency {
  id: string;
  name: string;
  image: string | null;
  coverage_city: Array<{ id: string; name: string }>;
  coverage_state: Array<{ id: string; name: string }>;
  tags: string;
  description: string;
  platforms: SMAgencyPlatform[];
  min_amount: number;
  influencer_type: string;
  language: Array<{ id: string; name: string }>;
  meta_role: string | null;
  youtube_category: string | null;
  response_time: string | null;
}

export interface SMAdPackageListItem {
  id: string;
  name: string;
  description: string;
  total_price: string;
}

export interface SMAgencyListResponse {
  status_code: number;
  status: boolean;
  data: {
    results: SMAdPackageListItem[];
    count: number;
    total_count: number;
    agency: SMAgency;
  };
}

// Full ad detail (from Doc 34)
export interface SMPlatformData {
  platform_id: string;
  platform_name: string;
  platform_code: string;
  total_views: string;
  total_posts: Array<{ id: string; number_of_posts: number; per_demand: boolean; is_active: boolean }>;
  release_events: Record<string, Array<{ id: string; name: string; is_active: boolean }>>;
  meta_feeds: Record<string, Array<{
    id: string; number_of_story: number; duration: number | null;
    description: string; feed_type: string; is_active: boolean;
  }>>;
  exclusive_interview: {
    id: string; description: string;
    min_duration: number; max_duration: number;
    min_cast: number; max_cast: number;
    number_of_interview: number; is_active: boolean;
  } | null;
  community_post: { id: string; number_of_posts: number; description: string; is_active: boolean } | null;
  l_band: { id: string; number_of_posts: number; description: string; is_active: boolean } | null;
}

export interface SMAdDetail {
  id: string;
  name: string;
  media: string;
  total_price: string;
  is_active: boolean;
  description: string;
  platforms: Record<string, SMPlatformData>;
  created_at: string;
}

export interface SMAdDetailResponse {
  status_code: number;
  status: boolean;
  data: {
    ad_format: SMAdDetail;
    sub_total: number;
    tax: number;
    total: number;
  };
}

export interface SMListingSearchResult {
  agency: SMAgency;
  packages: SMAdPackageListItem[];
}

// ─── API functions ────────────────────────────────────────────────────────────

async function fetchWithAuth<T>(url: string): Promise<T> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  return res.json();
}

/** List all social media influencer agencies (paginated) */
export async function listSocialMediaAgencies(params?: {
  platform?: string;
  city?: string;
  type?: string;
  search?: string;
  page?: number;
}): Promise<{
  results: SMListingSearchResult[];
  count: number;
}> {
  const qs = new URLSearchParams();
  if (params?.search)   qs.set("search", params.search);
  if (params?.platform) qs.set("platform", params.platform);
  if (params?.city)     qs.set("city", params.city);
  if (params?.type)     qs.set("influencer_type", params.type);
  if (params?.page)     qs.set("page", String(params.page));

  // The listing endpoint doesn't have a combined list — we use the agency list
  // and then get per-agency details.
  // For the initial listing page, fetch the full list (no agency filter).
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");

  const url = `${BASE}/api/social-media/social-media-listing/${qs.toString() ? "?" + qs.toString() : ""}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!res.ok) {
    // API may not support a general listing — return empty
    console.warn("Social media listing API returned", res.status);
    return { results: [], count: 0 };
  }

  const json = await res.json();
  // If returns a list of agencies directly
  const rawResults: any[] = json?.data?.results || [];
  const results: SMListingSearchResult[] = rawResults.map((item: any) => ({
    agency: item.agency || item,
    packages: item.packages || [],
  }));

  return { results, count: json?.data?.count || results.length };
}

/** Get packages for a specific agency */
export async function getAgencyPackages(agencyId: string): Promise<{
  agency: SMAgency;
  packages: SMAdPackageListItem[];
}> {
  const res = await fetchWithAuth<SMAgencyListResponse>(
    `${BASE}/api/social-media/social-media-listing/?agency=${agencyId}`
  );
  return {
    agency: res.data.agency,
    packages: res.data.results,
  };
}

/** Get full detail for a specific ad package */
export async function getSMAdDetail(adId: string): Promise<{
  ad: SMAdDetail;
  sub_total: number;
  tax: number;
  total: number;
}> {
  const res = await fetchWithAuth<SMAdDetailResponse>(
    `${BASE}/api/social-media/social-media-ad-listing/?ad=${adId}`
  );
  return {
    ad: res.data.ad_format,
    sub_total: res.data.sub_total,
    tax: res.data.tax,
    total: res.data.total,
  };
}

/** Get all available platforms */
export async function getSMPlatforms(): Promise<SMPlatform[]> {
  const res = await fetchWithAuth<{
    data: { results: SMPlatform[] };
  }>(`${BASE}/api/social-media/platforms/`);
  return res.data.results;
}

/** Add social media package to cart */
export async function addSMToCart(adId: string): Promise<{ cart_item_id: string }> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(`${BASE}/api/cart/producer/cart/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ item_type: "socialmedia", socialmedia_ad: adId }),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || json?.detail || `HTTP ${res.status}`);
  }

  return { cart_item_id: json.data.cart_item_id };
}