// lib/api/printMasterProducer.ts

import { API_BASE_URL, getAuthToken } from './config';

const BASE = API_BASE_URL;

// ─── Types ────────────────────────────────────────────────────────────────────

export type PMType = 'poster' | 'flex' | 'standee' | 'merch' | null;
export type PMCategory = 'clothing' | 'awards' | 'id-card' | null;

export interface PMListingItem {
  id: string;
  name: string | null;
  description: string | null;
  features: string[] | null;
  type: PMType;
  category: PMCategory;
  min_quantity: number | null;
  images: string[];
  min_amount: number | null;
}

export interface PMListingResponse {
  count: number;
  total_count: number;
  results: PMListingItem[];
  links: { next: string; previous: string };
}

export interface PMMaterial {
  id: string;
  rule_type: string;
  name: string;
  price_multiplier: string;
  delivery_option: null;
}

export interface PMAdFormat {
  id: string;
  name: string;
  width: string | null;
  height: string | null;
  images: string[];
  base_cost: string;
  description: string | null;
  area: string | null;
  material: PMMaterial[];
  size: PMMaterial[];
}

export interface PMPriceRule {
  id: string;
  rule_type: string;
  name: string | null;
  price_multiplier: string;
  delivery_option: null;
}

export interface PMDiscount {
  id: string;
  quantity: number;
  price_multiplier: string;
}

export interface PMAdDimension {
  id: string;
  name: string;
  width: string;
  height: string;
  area: string;
}

export interface PMGarmentColor {
  id: string;
  name: string;
  hex_code: string;
}

export interface PMDetailRecord {
  id: string;
  name: string | null;
  description: string | null;
  features: string[] | null;
  category: PMCategory;
  type: PMType;
  ad_format: PMAdFormat[];
  price_rule: {
    material?: PMPriceRule[];
    addon?: PMPriceRule[];
    delivery?: PMPriceRule[];
    position?: PMPriceRule[];
    print_color?: PMPriceRule[];
    size?: PMPriceRule[];
  };
  tax: number;
  min_quantity: number | null;
  discount: PMDiscount[];
  ad_dimension: PMAdDimension[];
  garment_color: PMGarmentColor[];
}

// Cart payload types
export interface PMCartPriceRule {
  rule_id: string;
  action: 'add' | 'remove';
}

export interface PMCartCustomFormat {
  width: number;
  height: number;
}

export interface PMAddToCartPayload {
  item_type: 'printmaster';
  media_asset?: string;          // poster / merch / id-card / clothing
  bill_board?: string;           // flex / standee (uses bill_board key)
  printmaster_adformat?: string; // single format id
  price_rule?: PMCartPriceRule[];
  quantity?: number;
}

export interface PMPatchCartPayload {
  printmaster_adformat?: string;
  printmaster_adformats?: Array<{ ad_id: string; action: 'add' | 'remove' }>;
  printmaster_ad_dimension?: string;
  price_rule?: PMCartPriceRule[];
  custom_format?: PMCartCustomFormat[];
  quantity?: number;
}

export interface PMCartResponse {
  cart_item_id: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function authFetch(url: string, options: RequestInit = {}): Promise<any> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (res.status === 204) return {};

  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { message: text }; }

  if (!res.ok) {
    throw new Error(json?.message || json?.detail || json?.error || `HTTP ${res.status}`);
  }
  return json;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export const printMasterProducerAPI = {

  /** GET /api/print-master/producer/listing/ — paginated listing */
  async getListing(page = 1): Promise<PMListingResponse> {
    const res = await authFetch(`${BASE}/api/print-master/producer/listing/?page=${page}`);
    return res.data as PMListingResponse;
  },

  /** GET /api/print-master/producer/listing/?asset={id} — single item detail */
  async getDetail(id: string): Promise<PMDetailRecord> {
    const res = await authFetch(`${BASE}/api/print-master/producer/listing/?asset=${id}`);
    return res.data as PMDetailRecord;
  },

  /** POST /api/cart/producer/cart/ — add print master item to cart */
  async addToCart(payload: PMAddToCartPayload): Promise<PMCartResponse> {
    const res = await authFetch(`${BASE}/api/cart/producer/cart/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { cart_item_id: res.data?.cart_item_id || res.data?.id || '' };
  },

  /** PATCH /api/cart/producer/cart/{cartItemId}/ — update cart item */
  async patchCartItem(cartItemId: string, payload: PMPatchCartPayload): Promise<void> {
    await authFetch(`${BASE}/api/cart/producer/cart/${cartItemId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};

// ─── Mapper: API listing item → Product type ─────────────────────────────────

const TYPE_TO_CATEGORY: Record<string, 'POSTER' | 'FLEX' | 'STANDEE' | 'MERCHANDISE' | 'ID CARD'> = {
  poster:  'POSTER',
  flex:    'FLEX',
  standee: 'STANDEE',
  merch:   'MERCHANDISE',
};

export function mapListingItemToProduct(item: PMListingItem): import('@/types/product').Product {
  const category = item.type
    ? (item.category === 'id-card' ? 'ID CARD' : TYPE_TO_CATEGORY[item.type] ?? 'POSTER')
    : 'POSTER';

  return {
    id: item.id,
    name: item.name || `${category} Service`,
    category,
    location: '—',
    vendor: {
      name: 'Print Agency',
      rating: 4.5,
      verified: true,
    },
    minQuantity: item.min_quantity ?? 1,
    minUnit: 'pcs',
    deliveryTime: 48,
    deliveryUnit: 'hrs',
    startingPrice: item.min_amount ?? 0,
    priceUnit: category === 'MERCHANDISE' ? 'piece' : 'SqFt',
    images: item.images.length > 0 ? item.images : [],
    specifications: {
      printFormat: item.type ?? '—',
      dimensions: '—',
      mediaType: item.category ?? '—',
    },
    productOverview: item.description ?? undefined,
    keyFeatures: item.features ?? undefined,
  };
}

export function mapDetailToProduct(
  detail: PMDetailRecord,
  base: import('@/types/product').Product,
): import('@/types/product').Product {
  const firstFormat = detail.ad_format?.[0];
  const materials   = detail.price_rule?.material ?? [];
  const addons      = detail.price_rule?.addon    ?? [];

  const sizeOptions = detail.ad_format.map(fmt => ({
    id:         fmt.id,
    label:      fmt.name,
    dimensions: fmt.width && fmt.height ? `${fmt.width} x ${fmt.height} ft` : fmt.name,
    sqft:       fmt.area ? `${fmt.area} Sq.Ft` : '',
    selected:   detail.ad_format.indexOf(fmt) === 0,
  }));

  const dimensionOptions = detail.ad_dimension.map(dim => ({
    id:         dim.id,
    label:      dim.name,
    dimensions: `${dim.width} x ${dim.height} ft`,
    sqft:       `${dim.area} Sq.Ft`,
  }));

  const materialOptions = (firstFormat?.material ?? materials).map(m => ({
    label: m.name,
    price: `₹${m.price_multiplier}`,
  }));

  const addOnOptions = addons.map(a => ({
    label: a.name ?? 'Add-on',
    price: `+₹${a.price_multiplier}`,
  }));

  const discounts = detail.discount.map((d, i) => ({
    range:    `${d.quantity}+ units`,
    discount: `${d.price_multiplier}% OFF`,
  }));

  const garmentColors = detail.garment_color.map(gc => ({
    id:    gc.id,
    color: gc.hex_code,
    name:  gc.name,
  }));

  return {
    ...base,
    name:         detail.name ?? base.name,
    productOverview: detail.description ?? base.productOverview,
    keyFeatures:  detail.features ?? base.keyFeatures,
    minQuantity:  detail.min_quantity ?? base.minQuantity,
    sizeOptions:  sizeOptions.length > 0 ? sizeOptions : undefined,
    materialOptions: materialOptions.length > 0 ? materialOptions : undefined,
    addOnOptions: addOnOptions.length > 0 ? addOnOptions : undefined,
    quantityDiscounts: discounts.length > 0 ? discounts : base.quantityDiscounts,
    garmentColors: garmentColors.length > 0 ? garmentColors : undefined,
    // Carry detail through for cart use
    _detail: detail,
  } as any;
}