// lib/api/printMaster.ts
// Complete API layer for Print Master — Poster, Flex, Standee, Merch

import { API_BASE_URL, getAuthToken } from './config';

const BASE = API_BASE_URL;

// ─── Shared helpers ───────────────────────────────────────────────────────────

async function authFetch(
  url: string,
  options: RequestInit = {},
): Promise<any> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { message: text }; }

  if (!res.ok) {
    throw new Error(
      json?.message || json?.detail || json?.error || `HTTP ${res.status}`,
    );
  }
  return json;
}

async function authFetchForm(url: string, fd: FormData, method = 'POST'): Promise<any> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });

  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { message: text }; }

  if (!res.ok) {
    throw new Error(json?.message || json?.detail || `HTTP ${res.status}`);
  }
  return json;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProductType = 'poster' | 'flex' | 'standee' | 'merch';
export type MerchCategory = 'clothing' | 'awards' | 'id-card';
export type RuleType = 'material' | 'addon' | 'delivery' | 'position' | 'print_color' | 'size';

export interface DeliveryOption {
  id: string;
  code: string | null;
  name: string | null;
}

export interface PriceRuleItem {
  id: string;
  rule_type: RuleType;
  name: string | null;
  price_multiplier: string;
  delivery_option: {
    id: string;
    code: string;
    name: string;
  } | null;
}

export interface AdFormatMaterial {
  id: string;
  rule_type: 'material';
  name: string;
  price_multiplier: string;
  delivery_option: null;
}

export interface AdFormatSize {
  id: string;
  rule_type: 'size';
  name: string;
  price_multiplier: string;
  delivery_option: null;
}

export interface AdFormat {
  id: string;
  name: string;
  width: string | null;
  height: string | null;
  images: string[];
  base_cost: string | null;
  description: string | null;
  area: string | null;
  material: AdFormatMaterial[];
  size: AdFormatSize[];
}

export interface AdDimension {
  id: string;
  name: string;
  width: string;
  height: string;
  area: string;
}

export interface GarmentColor {
  id: string;
  name: string;
  hex_code: string;
}

export interface Discount {
  id: string;
  quantity: number;
  price_multiplier: string;
}

export interface PrintMasterRecord {
  id: string;
  name: string | null;
  description: string | null;
  features: string[] | null;
  category: MerchCategory | null;
  type: ProductType | null;
  ad_format: AdFormat[];
  price_rule: {
    material?: PriceRuleItem[];
    addon?: PriceRuleItem[];
    delivery?: PriceRuleItem[];
    position?: PriceRuleItem[];
    print_color?: PriceRuleItem[];
    size?: PriceRuleItem[];
  };
  tax: number;
  min_quantity: number | null;
  discount: Discount[];
  ad_dimension: AdDimension[];
  garment_color: GarmentColor[];
}

export interface LivePreviewResponse {
  'ad-details': PrintMasterRecord;
  base_price: number;
  tax_percentage: number;
  total_price: number;
  finishing: number;
  tax_amount: number;
  total_amount: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// DELIVERY OPTIONS
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/print-master/delivery-option/ */
export async function getDeliveryOptions(): Promise<DeliveryOption[]> {
  const json = await authFetch(`${BASE}/api/print-master/delivery-option/`);
  return (json?.data?.results ?? []).filter(
    (o: DeliveryOption) => o.code && o.name,
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// POSTER DETAILS  (works for poster + flex + standee + merch)
// POST / GET / PATCH /api/print-master/poster-details/
// ─────────────────────────────────────────────────────────────────────────────

export interface PosterDetailsInput {
  type: ProductType;
  category?: MerchCategory;
  name?: string;
  description?: string;
  features?: string[];

  // formats — each item can carry nested material[] and size[]
  ad_format?: Array<{
    name: string;
    width?: number;
    height?: number;
    base_cost?: number;
    description?: string;
    // standee / merch variants carry per-format materials
    material?: Array<{ name: string; price_multiplier: number }>;
    size?: Array<{ name: string; price_multiplier: number }>;
    images?: File[];
  }>;

  // flat price rules (materials, addons, delivery for poster / flex / standee)
  price_rule?: Array<{
    rule_type: RuleType;
    name?: string;
    price_multiplier?: number;
    delivery_option?: string; // delivery option UUID
  }>;

  discount?: Array<{ quantity: number; price_multiplier: number }>;

  // standee dimensions
  ad_dimension?: Array<{ name: string; width: number; height: number }>;

  // merch
  garment_color?: Array<{ name: string; hex_code: string }>;

  tax?: number;
  min_quantity?: number;
}

function buildPosterFormData(input: PosterDetailsInput): FormData {
  const fd = new FormData();

  fd.append('type', input.type);
  if (input.category)    fd.append('category',    input.category);
  if (input.name)        fd.append('name',        input.name);
  if (input.description) fd.append('description', input.description);
  if (input.features?.length) {
    fd.append('features', JSON.stringify(input.features));
  }
  if (input.tax         !== undefined) fd.append('tax',          String(input.tax));
  if (input.min_quantity !== undefined) fd.append('min_quantity', String(input.min_quantity));

  // ad_format
  input.ad_format?.forEach((fmt, i) => {
    fd.append(`ad_format[${i}][name]`, fmt.name);
    if (fmt.width    !== undefined) fd.append(`ad_format[${i}][width]`,     String(fmt.width));
    if (fmt.height   !== undefined) fd.append(`ad_format[${i}][height]`,    String(fmt.height));
    if (fmt.base_cost !== undefined) fd.append(`ad_format[${i}][base_cost]`, String(fmt.base_cost));
    if (fmt.description)            fd.append(`ad_format[${i}][description]`, fmt.description);

    // nested materials per format (standee / merch)
    fmt.material?.forEach((m, mi) => {
      fd.append(`ad_format[${i}][material][${mi}][name]`,             m.name);
      fd.append(`ad_format[${i}][material][${mi}][price_multiplier]`, String(m.price_multiplier));
    });

    // nested sizes per format (merch clothing)
    fmt.size?.forEach((s, si) => {
      fd.append(`ad_format[${i}][size][${si}][name]`,             s.name);
      fd.append(`ad_format[${i}][size][${si}][price_multiplier]`, String(s.price_multiplier));
    });

    // images
    fmt.images?.forEach((img) => {
      if (img instanceof File) fd.append(`ad_format[${i}][images]`, img);
    });
  });

  // price_rule
  input.price_rule?.forEach((rule, i) => {
    fd.append(`price_rule[${i}][rule_type]`, rule.rule_type);
    if (rule.name             !== undefined) fd.append(`price_rule[${i}][name]`,             rule.name);
    if (rule.price_multiplier !== undefined) fd.append(`price_rule[${i}][price_multiplier]`, String(rule.price_multiplier));
    if (rule.delivery_option)               fd.append(`price_rule[${i}][delivery_option]`,  rule.delivery_option);
  });

  // discount
  input.discount?.forEach((d, i) => {
    fd.append(`discount[${i}][quantity]`,         String(d.quantity));
    fd.append(`discount[${i}][price_multiplier]`, String(d.price_multiplier));
  });

  // ad_dimension (standee)
  input.ad_dimension?.forEach((dim, i) => {
    fd.append(`ad_dimension[${i}][name]`,   dim.name);
    fd.append(`ad_dimension[${i}][width]`,  String(dim.width));
    fd.append(`ad_dimension[${i}][height]`, String(dim.height));
  });

  // garment_color (merch)
  input.garment_color?.forEach((gc, i) => {
    fd.append(`garment_color[${i}][name]`,     gc.name);
    fd.append(`garment_color[${i}][hex_code]`, gc.hex_code);
  });

  return fd;
}

/** POST /api/print-master/poster-details/ — creates a new record */
export async function createPosterDetails(
  input: PosterDetailsInput,
): Promise<PrintMasterRecord> {
  const fd  = buildPosterFormData(input);
  const res = await authFetchForm(`${BASE}/api/print-master/poster-details/`, fd, 'POST');
  return res.data;
}

/** GET /api/print-master/poster-details/?type={type} — lists all records of a given type */
export async function getPosterList(type: ProductType, category?: string): Promise<PrintMasterRecord[]> {
  const params = new URLSearchParams({ type });
  if (category) params.set('category', category);
  const res = await authFetch(`${BASE}/api/print-master/poster-details/?${params}`);
  // API may return { results: [...] } or { data: [...] } or just an array
  const data = res?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (data && typeof data === 'object' && !Array.isArray(data) && data.id) return [data];
  return [];
}

/** DELETE /api/print-master/poster-details/{id}/ */
export async function deletePosterDetails(id: string): Promise<void> {
  await authFetch(`${BASE}/api/print-master/poster-details/${id}/`, { method: 'DELETE' });
}

/** GET /api/print-master/poster-details/ — gets the current agency record */
export async function getPosterDetails(): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/poster-details/`);
  return res.data;
}

/** PATCH /api/print-master/poster-details/{id}/ — updates an existing record */
export async function updatePosterDetails(
  id: string,
  input: Partial<PosterDetailsInput>,
): Promise<PrintMasterRecord> {
  const fd  = buildPosterFormData(input as PosterDetailsInput);
  const res = await authFetchForm(`${BASE}/api/print-master/poster-details/${id}/`, fd, 'PATCH');
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// AD FORMAT  (individual format CRUD)
// ─────────────────────────────────────────────────────────────────────────────

export interface AdFormatInput {
  name: string;
  width?: number;
  height?: number;
  base_cost?: number;
  description?: string;
  type?: ProductType;
  category?: MerchCategory;
  images?: File[];
}

function buildAdFormatFD(input: AdFormatInput): FormData {
  const fd = new FormData();
  fd.append('name', input.name);
  if (input.width       !== undefined) fd.append('width',       String(input.width));
  if (input.height      !== undefined) fd.append('height',      String(input.height));
  if (input.base_cost   !== undefined) fd.append('base_cost',   String(input.base_cost));
  if (input.description)               fd.append('description', input.description);
  if (input.type)                      fd.append('type',        input.type);
  if (input.category)                  fd.append('category',    input.category);
  input.images?.forEach((img) => {
    if (img instanceof File) fd.append('images', img);
  });
  return fd;
}

/** POST /api/print-master/ad-format/ */
export async function createAdFormat(input: AdFormatInput): Promise<PrintMasterRecord> {
  const fd  = buildAdFormatFD(input);
  const res = await authFetchForm(`${BASE}/api/print-master/ad-format/`, fd, 'POST');
  return res.data;
}

/** PATCH /api/print-master/ad-format/{id}/ */
export async function updateAdFormat(
  id: string,
  input: Partial<AdFormatInput>,
): Promise<PrintMasterRecord> {
  const fd  = buildAdFormatFD(input as AdFormatInput);
  const res = await authFetchForm(`${BASE}/api/print-master/ad-format/${id}/`, fd, 'PATCH');
  return res.data;
}

/** DELETE /api/print-master/ad-format/{id}/ */
export async function deleteAdFormat(id: string): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/ad-format/${id}/`, { method: 'DELETE' });
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// AD FORMAT MATERIAL  (standee / merch — creates format WITH nested materials)
// POST /api/print-master/ad-format-material/
// ─────────────────────────────────────────────────────────────────────────────

export interface AdFormatMaterialInput {
  name: string;
  base_cost?: number;
  description?: string;
  type: ProductType;
  category?: MerchCategory;
  material: Array<{ name: string; price_multiplier: number }>;
  size?: Array<{ name: string; price_multiplier: number }>;
}

export async function createAdFormatWithMaterial(
  input: AdFormatMaterialInput,
): Promise<PrintMasterRecord> {
  const fd = new FormData();
  fd.append('name', input.name);
  if (input.base_cost   !== undefined) fd.append('base_cost',   String(input.base_cost));
  if (input.description)               fd.append('description', input.description);
  fd.append('type', input.type);
  if (input.category) fd.append('category', input.category);

  input.material.forEach((m, i) => {
    fd.append(`material[${i}][name]`,             m.name);
    fd.append(`material[${i}][price_multiplier]`, String(m.price_multiplier));
  });

  input.size?.forEach((s, i) => {
    fd.append(`size[${i}][name]`,             s.name);
    fd.append(`size[${i}][price_multiplier]`, String(s.price_multiplier));
  });

  const res = await authFetchForm(`${BASE}/api/print-master/ad-format-material/`, fd, 'POST');
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// PRICE RULE
// ─────────────────────────────────────────────────────────────────────────────

export interface PriceRuleInput {
  rule_type: RuleType;
  name: string;
  price_multiplier: number;
  type: ProductType;
  category?: MerchCategory;
  delivery_option?: string;
}

/** POST /api/print-master/price-rule/ */
export async function createPriceRule(input: PriceRuleInput): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/price-rule/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** PATCH /api/print-master/price-rule/{id}/ */
export async function updatePriceRule(
  id: string,
  input: Partial<{ name: string; price_multiplier: number; delivery_option: string }>,
): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/price-rule/${id}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** DELETE /api/print-master/price-rule/{id}/ */
export async function deletePriceRule(id: string): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/price-rule/${id}/`, { method: 'DELETE' });
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// AD DIMENSION  (standee)
// ─────────────────────────────────────────────────────────────────────────────

export interface AdDimensionInput {
  name: string;
  width: number;
  height: number;
  type?: ProductType;
}

/** POST /api/print-master/ad-dimension/ */
export async function createAdDimension(input: AdDimensionInput): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/ad-dimension/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** PATCH /api/print-master/ad-dimension/{id}/ */
export async function updateAdDimension(
  id: string,
  input: Partial<AdDimensionInput>,
): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/ad-dimension/${id}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** DELETE /api/print-master/ad-dimension/{id}/ */
export async function deleteAdDimension(id: string): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/ad-dimension/${id}/`, { method: 'DELETE' });
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// DISCOUNT DETAILS
// ─────────────────────────────────────────────────────────────────────────────

export interface DiscountInput {
  quantity: number;
  price_multiplier: number;
  type: ProductType;
  category?: MerchCategory;
}

/** POST /api/print-master/discount-details/ */
export async function createDiscount(input: DiscountInput): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/discount-details/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** PATCH /api/print-master/discount-details/{id}/ */
export async function updateDiscount(
  id: string,
  input: Partial<{ quantity: number; price_multiplier: number }>,
): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/discount-details/${id}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** DELETE /api/print-master/discount-details/{id}/ */
export async function deleteDiscount(id: string): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/discount-details/${id}/`, { method: 'DELETE' });
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// BASIC DETAILS  (tax + min_quantity per type)
// ─────────────────────────────────────────────────────────────────────────────

export interface BasicDetailsInput {
  tax: number;
  min_quantity: number;
  type: ProductType;
  category?: MerchCategory;
}

/** POST /api/print-master/basic-details/ */
export async function updateBasicDetails(input: BasicDetailsInput): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/basic-details/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// GARMENT COLOR  (merch clothing)
// ─────────────────────────────────────────────────────────────────────────────

export interface GarmentColorInput {
  name: string;
  hex_code: string;
}

/** POST /api/print-master/garment-color/ */
export async function createGarmentColor(input: GarmentColorInput): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/garment-color/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** PATCH /api/print-master/garment-color/{id}/ */
export async function updateGarmentColor(
  id: string,
  input: Partial<GarmentColorInput>,
): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/garment-color/${id}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.data;
}

/** DELETE /api/print-master/garment-color/{id}/ */
export async function deleteGarmentColor(id: string): Promise<PrintMasterRecord> {
  const res = await authFetch(`${BASE}/api/print-master/garment-color/${id}/`, { method: 'DELETE' });
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// AD IMAGE  (delete only per Postman)
// ─────────────────────────────────────────────────────────────────────────────

/** DELETE /api/print-master/ad-image/{id}/ */
export async function deleteAdImage(id: string): Promise<void> {
  await authFetch(`${BASE}/api/print-master/ad-image/${id}/`, { method: 'DELETE' });
}

// ─────────────────────────────────────────────────────────────────────────────
// AGENCY LIVE PREVIEW
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/print-master/agency-live-preview/?type={type} */
export async function getAgencyLivePreview(
  type: ProductType,
): Promise<LivePreviewResponse> {
  const res = await authFetch(
    `${BASE}/api/print-master/agency-live-preview/?type=${type}`,
  );
  return res.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONVENIENCE: full "save all at once" for Poster & Flex
// Calls createPosterDetails with the full flattened payload
// ─────────────────────────────────────────────────────────────────────────────

export interface PosterFlexUIState {
  type: 'poster' | 'flex';
  name: string;
  description: string;
  features: string[];
  formats: Array<{ name: string; widthFt: number; heightFt: number; images?: File[] }>;
  materials: Array<{ name: string; price: number }>;
  finishes: Array<{ name: string; extraCost: number }>;
  deliveryOptions: Array<{ id: string; name: string; surcharge: number; enabled: boolean }>;
  discounts: Array<{ minQty: number; discount: number }>;
  gstRate: number;
  minQuantity: number;
}

export function buildPosterFlexPayload(ui: PosterFlexUIState): PosterDetailsInput {
  const priceRules: PosterDetailsInput['price_rule'] = [];

  ui.materials.forEach((m) =>
    priceRules.push({ rule_type: 'material', name: m.name, price_multiplier: m.price }),
  );
  ui.finishes.forEach((f) =>
    priceRules.push({ rule_type: 'addon', name: f.name, price_multiplier: f.extraCost }),
  );
  ui.deliveryOptions
    .filter((d) => d.enabled && d.id)
    .forEach((d) =>
      priceRules.push({
        rule_type: 'delivery',
        delivery_option: d.id,
        price_multiplier: d.surcharge,
      }),
    );

  return {
    type: ui.type,
    name: ui.name,
    description: ui.description,
    features: ui.features.filter(Boolean),
    ad_format: ui.formats.map((f) => ({
      name: f.name,
      width: f.widthFt,
      height: f.heightFt,
      images: f.images,
    })),
    price_rule: priceRules,
    discount: ui.discounts.map((d) => ({
      quantity: d.minQty,
      price_multiplier: d.discount,
    })),
    tax: ui.gstRate,
    min_quantity: ui.minQuantity,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CONVENIENCE: full "save all at once" for Standee
// ─────────────────────────────────────────────────────────────────────────────

export interface StandeeUIState {
  variants: Array<{
    name: string;
    baseCost: number;
    subtitle: string;
    enabled: boolean;
    materials: Array<{ name: string; price: number }>;
  }>;
  finishes: Array<{ name: string; extraCost: number }>;
  dimensions: Array<{ name: string; width: number; height: number }>;
  deliveryOptions: Array<{ id: string; surcharge: number; enabled: boolean }>;
  discounts: Array<{ minQty: number; discount: number }>;
  gstRate: number;
  minQuantity: number;
}

export function buildStandeePayload(ui: StandeeUIState): PosterDetailsInput {
  const priceRules: PosterDetailsInput['price_rule'] = [];

  ui.finishes.forEach((f) =>
    priceRules.push({ rule_type: 'addon', name: f.name, price_multiplier: f.extraCost }),
  );
  ui.deliveryOptions
    .filter((d) => d.enabled && d.id)
    .forEach((d) =>
      priceRules.push({
        rule_type: 'delivery',
        delivery_option: d.id,
        price_multiplier: d.surcharge,
      }),
    );

  return {
    type: 'standee',
    ad_format: ui.variants
      .filter((v) => v.enabled)
      .map((v) => ({
        name: v.name,
        base_cost: v.baseCost,
        description: v.subtitle,
        material: v.materials.map((m) => ({ name: m.name, price_multiplier: m.price })),
      })),
    price_rule: priceRules,
    ad_dimension: ui.dimensions.map((d) => ({
      name: d.name,
      width: d.width,
      height: d.height,
    })),
    discount: ui.discounts.map((d) => ({
      quantity: d.minQty,
      price_multiplier: d.discount,
    })),
    tax: ui.gstRate,
    min_quantity: ui.minQuantity,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CONVENIENCE: full "save all at once" for Merch Clothing
// ─────────────────────────────────────────────────────────────────────────────

export interface MerchClothingUIState {
  variants: Array<{
    name: string;
    price: number;
    subtitle: string;
    enabled: boolean;
    fabrics: Array<{ name: string; price: number }>;
    sizes: Array<{ size: string; priceAddition: number }>;
  }>;
  garmentColors: Array<{ name: string; hexCode: string }>;
  printingPositions: Array<{ name: string; price: number }>;
  printColors: Array<{ name: string; priceAddition: number }>;
  addons: Array<{ name: string; extraCost: number }>;
  deliveryOptions: Array<{ id: string; surcharge: number; enabled: boolean }>;
  discounts: Array<{ minQty: number; discount: number }>;
  gstRate: number;
  minQuantity: number;
}

export function buildMerchClothingPayload(ui: MerchClothingUIState): PosterDetailsInput {
  const priceRules: PosterDetailsInput['price_rule'] = [];

  ui.printingPositions.forEach((p) =>
    priceRules.push({ rule_type: 'position', name: p.name, price_multiplier: p.price }),
  );
  ui.printColors.forEach((c) =>
    priceRules.push({ rule_type: 'print_color', name: c.name, price_multiplier: c.priceAddition }),
  );
  ui.addons.forEach((a) =>
    priceRules.push({ rule_type: 'addon', name: a.name, price_multiplier: a.extraCost }),
  );
  ui.deliveryOptions
    .filter((d) => d.enabled && d.id)
    .forEach((d) =>
      priceRules.push({
        rule_type: 'delivery',
        delivery_option: d.id,
        price_multiplier: d.surcharge,
      }),
    );

  return {
    type: 'merch',
    category: 'clothing',
    ad_format: ui.variants
      .filter((v) => v.enabled)
      .map((v) => ({
        name: v.name,
        base_cost: v.price,
        description: v.subtitle,
        material: v.fabrics.map((f) => ({ name: f.name, price_multiplier: f.price })),
        size: v.sizes.map((s) => ({ name: s.size, price_multiplier: s.priceAddition })),
      })),
    price_rule: priceRules,
    garment_color: ui.garmentColors.map((c) => ({ name: c.name, hex_code: c.hexCode })),
    discount: ui.discounts.map((d) => ({
      quantity: d.minQty,
      price_multiplier: d.discount,
    })),
    tax: ui.gstRate,
    min_quantity: ui.minQuantity,
  };
}