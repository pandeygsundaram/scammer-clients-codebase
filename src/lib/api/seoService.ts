// lib/api/seoService.ts

import { apiRequest, getAuthToken } from "./config";

const BASE = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SEOPlatform {
  id: string;
  name: string;
}

export interface SEOCategory {
  id: string;
  name: string;
  seo_platforms: SEOPlatform[];
}

export interface DiscountTier {
  id?: string;
  min_quantity: number;
  max_quantity: number;
  discount_value: number | string;
}

export interface ServiceDiscount {
  id?: string;
  label: string;
  min_quantity: number;
  max_quantity: number;
  default: number;
  discount_tiers: DiscountTier[];
}

export interface ServiceAddOn {
  id?: string;
  name: string;
  description: string;
  price_stratergy: "fixed" | "per_unit";
  price_multiplier: number | string;
  service_discount: ServiceDiscount[];
}

export interface ServiceProcess {
  id?: string;
  title: string;
  description: string;
}

export interface ServiceImage {
  id: string;
  image: string;
}

/** Full detail shape returned by GET /seo/service/{id}/ */
export interface SEOServiceDetail {
  id: string;
  category: SEOCategory;
  platform: SEOPlatform;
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
  service_image: ServiceImage[];
  service_process: ServiceProcess[];
  service_add_on: ServiceAddOn[];
}

/** List item shape returned by GET /seo/service/ */
export interface SEOServiceListItem {
  id: string;
  category: string;           // UUID (not nested in list)
  platform: string;           // UUID (not nested in list)
  is_custom: boolean;
  platform_custom_name: string | null;
  description: string;
  delivery_time: number;
  features: string[];
  base_package_name: string;
  base_package_price: string;
  base_package_description: string;
  base_package_delivery: string;
  service_image: ServiceImage[];
  no_of_addon: number;
  created_at: string;
}

export interface SEOServiceListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    count: number;
    total_count: number;
    results: SEOServiceListItem[];
  };
}

export interface SEOServiceDetailResponse {
  status_code?: number;
  status: boolean;
  message: string;
  data: SEOServiceDetail;
}

export interface SEOCategoryListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    count: number;
    results: SEOCategory[];
  };
}

// ─── Category API ─────────────────────────────────────────────────────────────

export async function getSEOCategories(): Promise<SEOCategory[]> {
  const res = await apiRequest<SEOCategoryListResponse>(
    `${BASE}/api/seo/category/`,
    { method: "GET" }
  );
  return res.data.results;
}

// ─── Service List & Detail ────────────────────────────────────────────────────

export async function getSEOServices(search?: string): Promise<SEOServiceListItem[]> {
  const url = search
    ? `${BASE}/api/seo/service/?search=${encodeURIComponent(search)}`
    : `${BASE}/api/seo/service/`;
  const res = await apiRequest<SEOServiceListResponse>(url, { method: "GET" });
  return res.data.results;
}

export async function getSEOServiceById(id: string): Promise<SEOServiceDetail> {
  const res = await apiRequest<SEOServiceDetailResponse>(
    `${BASE}/api/seo/service/${id}/`,
    { method: "GET" }
  );
  return res.data;
}

// ─── Create Service (multipart/form-data) ────────────────────────────────────

export interface CreateServicePayload {
  category: string;                     // category UUID
  platform: string;                     // platform UUID
  description: string;
  delivery_time: number;
  features: string[];
  base_package_name: string;
  base_package_price: number;
  base_package_description: string;
  base_package_delivery: string;
  is_gst_included: boolean;
  gst: number;
  process: Array<{ title: string; description: string }>;
  add_ons: ServiceAddOn[];
}

export async function createSEOService(payload: CreateServicePayload): Promise<SEOServiceDetail> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");

  const fd = buildServiceFormData(payload);

  const res = await fetch(`${BASE}/api/seo/service/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err}`);
  }

  const json = await res.json();
  return json.data;
}

// ─── Update Service (PATCH, multipart/form-data) ──────────────────────────────

export async function updateSEOService(
  id: string,
  payload: Partial<CreateServicePayload>
): Promise<SEOServiceDetail> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");

  const fd = buildServiceFormData(payload as CreateServicePayload, true);

  const res = await fetch(`${BASE}/api/seo/service/${id}/`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err}`);
  }

  const json = await res.json();
  return json.data;
}

// ─── Delete Service ───────────────────────────────────────────────────────────

export async function deleteSEOService(id: string): Promise<void> {
  await apiRequest<void>(`${BASE}/api/seo/service/${id}/`, { method: "DELETE" });
}

// ─── Delete Process Step ──────────────────────────────────────────────────────

export async function deleteSEOProcess(serviceId: string, processId: string): Promise<SEOServiceDetail> {
  const res = await apiRequest<SEOServiceDetailResponse>(
    `${BASE}/api/seo/service/${serviceId}/process/${processId}/`,
    { method: "DELETE" }
  );
  return res.data;
}

// ─── Delete Add-On ────────────────────────────────────────────────────────────

export async function deleteSEOAddOn(serviceId: string, addOnId: string): Promise<SEOServiceDetail> {
  const res = await apiRequest<SEOServiceDetailResponse>(
    `${BASE}/api/seo/service/${serviceId}/addon/${addOnId}/`,
    { method: "DELETE" }
  );
  return res.data;
}

// ─── Delete Discount ──────────────────────────────────────────────────────────

export async function deleteSEODiscount(serviceId: string, discountId: string): Promise<SEOServiceDetail> {
  const res = await apiRequest<SEOServiceDetailResponse>(
    `${BASE}/api/seo/service/${serviceId}/discount/${discountId}/`,
    { method: "DELETE" }
  );
  return res.data;
}

// ─── Delete Image ──────────────────────────────────────────────────────────────

export async function deleteSEOImage(serviceId: string, imageId: string): Promise<void> {
  await apiRequest<void>(
    `${BASE}/api/seo/service/${serviceId}/image/${imageId}/`,
    { method: "DELETE" }
  );
}

// ─── FormData Builder ─────────────────────────────────────────────────────────

function buildServiceFormData(payload: CreateServicePayload, isPatch = false): FormData {
  const fd = new FormData();

  if (payload.category)              fd.append("category",               payload.category);
  if (payload.platform)              fd.append("platform",               payload.platform);
  if (payload.description)          fd.append("description",            payload.description);
  if (payload.delivery_time != null) fd.append("delivery_time",          String(payload.delivery_time));

  // features as JSON array string
  if (payload.features?.length) {
    fd.append("features", JSON.stringify(payload.features));
  }

  if (payload.base_package_name)        fd.append("base_package_name",        payload.base_package_name);
  if (payload.base_package_price != null) fd.append("base_package_price",     String(payload.base_package_price));
  if (payload.base_package_description) fd.append("base_package_description", payload.base_package_description);
  if (payload.base_package_delivery)    fd.append("base_package_delivery",    payload.base_package_delivery);
  if (payload.is_gst_included != null)  fd.append("is_gst_included",         String(payload.is_gst_included));
  if (payload.gst != null)              fd.append("gst",                      String(payload.gst));

  // process steps
  payload.process?.forEach((step, i) => {
    fd.append(`process[${i}][title]`,       step.title);
    fd.append(`process[${i}][description]`, step.description);
  });

  // add-ons
  payload.add_ons?.forEach((addOn, i) => {
    if (addOn.id) fd.append(`add_on[${i}][id]`, addOn.id);
    fd.append(`add_on[${i}][name]`,            addOn.name);
    fd.append(`add_on[${i}][description]`,     addOn.description || "");
    fd.append(`add_on[${i}][price_stratergy]`, addOn.price_stratergy);
    fd.append(`add_on[${i}][price_multiplier]`, String(addOn.price_multiplier));

    addOn.service_discount?.forEach((disc, di) => {
      if (disc.id) fd.append(`add_on[${i}][discount][${di}][id]`, disc.id);
      fd.append(`add_on[${i}][discount][${di}][label]`,        disc.label);
      fd.append(`add_on[${i}][discount][${di}][min_quantity]`, String(disc.min_quantity));
      fd.append(`add_on[${i}][discount][${di}][max_quantity]`, String(disc.max_quantity));
      fd.append(`add_on[${i}][discount][${di}][default]`,      String(disc.default));

      disc.discount_tiers?.forEach((tier, ti) => {
        if (tier.id) fd.append(`add_on[${i}][discount][${di}][discount_tiers][${ti}][id]`, tier.id);
        fd.append(`add_on[${i}][discount][${di}][discount_tier][${ti}][min_quantity]`, String(tier.min_quantity));
        fd.append(`add_on[${i}][discount][${di}][discount_tier][${ti}][max_quantity]`, String(tier.max_quantity));
        fd.append(`add_on[${i}][discount][${di}][discount_tier][${ti}][discount_value]`, String(tier.discount_value));
      });
    });
  });

  return fd;
}