// lib/api/seoProducerAPI.ts

import { getAuthToken } from "./config";

const BASE = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SEOProducerCategory {
  id: string;
  name: string;
}

export interface SEOProducerPlatform {
  id: string;
  name: string;
}

export interface SEOProducerMedia {
  id: string;
  name: string;
  description: string;
  tags: Record<string, boolean>;
  image: string | null;
}

export interface SEOProducerServiceListItem {
  id: string;
  media: SEOProducerMedia;
  category: SEOProducerCategory;
  platform: SEOProducerPlatform;
  is_custom: boolean;
  platform_custom_name: string | null;
  description: string;
  delivery_time: number;
  features: string[];
  base_package_name: string;
  base_package_price: string;
  base_package_description: string;
  base_package_delivery: string;
  is_gst_included: boolean;
  gst: number;
  service_image: Array<{ id: string; image: string }>;
}

export interface SEOProducerServiceProcess {
  id: string;
  title: string;
  description: string;
}

export interface SEOProducerServiceAddOn {
  id: string;
  name: string;
  description: string;
  price_stratergy: "fixed" | "per_unit";
  price_multiplier: string;
  service_discount: any[];
}

export interface SEOProducerServiceDetail extends SEOProducerServiceListItem {
  service_process: SEOProducerServiceProcess[];
  service_add_on: SEOProducerServiceAddOn[];
}

export interface SEOProducerListResponse {
  status_code: number;
  status: boolean;
  data: {
    count: number;
    total_count: number;
    results: SEOProducerServiceListItem[];
  };
}

export interface SEOProducerDetailResponse {
  status_code: number;
  status: boolean;
  data: SEOProducerServiceDetail;
}

export interface SEOCartAddOn {
  add_on: string;
  quantity: number;
}

export interface SEOCartRequest {
  item_type: "seo";
  seo_service: string;
  seo_addons?: SEOCartAddOn[];
}

// ─── API functions ────────────────────────────────────────────────────────────

async function fetchWithAuth<T>(url: string): Promise<T> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${err || res.statusText}`);
  }
  return res.json();
}

/** GET /api/seo/producer/listing/ — list services with optional filters */
export async function getSEOProducerListing(params?: {
  category?: string;
  platform?: string;
  search?: string;
}): Promise<SEOProducerServiceListItem[]> {
  const qs = new URLSearchParams();
  if (params?.category) qs.set("category", params.category);
  if (params?.platform) qs.set("platform", params.platform);
  if (params?.search)   qs.set("search", params.search);

  const url = `${BASE}/api/seo/producer/listing/${qs.toString() ? "?" + qs.toString() : ""}`;
  const res = await fetchWithAuth<SEOProducerListResponse>(url);
  return res.data.results;
}

/** GET /api/seo/producer/listing/{id}/ — full detail for one service */
export async function getSEOProducerServiceDetail(id: string): Promise<SEOProducerServiceDetail> {
  const res = await fetchWithAuth<SEOProducerDetailResponse>(
    `${BASE}/api/seo/producer/listing/${id}/`
  );
  return res.data;
}

/** GET /api/seo/category/ — for filter dropdowns (reuse existing) */
export async function getSEOProducerCategories() {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${BASE}/api/seo/category/`, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const json = await res.json();
  return json.data?.results ?? [];
}

/** POST /api/cart/producer/cart/ — add SEO service + optional add-ons to cart */
export async function addSEOToCart(
  serviceId: string,
  addOns: SEOCartAddOn[] = [],
): Promise<{ cart_item_id: string }> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");

  const body: SEOCartRequest = {
    item_type: "seo",
    seo_service: serviceId,
  };
  if (addOns.length > 0) body.seo_addons = addOns;

  const res = await fetch(`${BASE}/api/cart/producer/cart/`, {
    method:  "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body:    JSON.stringify(body),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json?.message || json?.detail || `HTTP ${res.status}`);
  return { cart_item_id: json.data.cart_item_id };
}