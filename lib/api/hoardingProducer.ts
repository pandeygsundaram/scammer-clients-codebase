// lib/api/hoardingProducer.ts
// Producer-side hoarding API — listing, detail, compare

'use client';

import { API_BASE_URL, getAuthToken } from './config';

// ─── Endpoints ───────────────────────────────────────

const PRODUCER_ENDPOINTS = {
  billboardListing: `${API_BASE_URL}/api/hoarding/producer/billboard-listing/`,
  hoardingDetail: (id: string) =>
    `${API_BASE_URL}/api/hoarding/producer/hoardings/${id}/`,
  compare: `${API_BASE_URL}/api/hoarding/producer/hoardings/compare/`,
  cities: `${API_BASE_URL}/api/hoarding/city-list/`,
  states: `${API_BASE_URL}/api/hoarding/state-list/`,
  mediaTypes: `${API_BASE_URL}/api/hoarding/fields/media-type/`,
  cart: {
    base: `${API_BASE_URL}/api/cart/producer/cart/`,
    getById: (id: string) => `${API_BASE_URL}/api/cart/producer/cart/${id}/`,
    bulkAdd: `${API_BASE_URL}/api/cart/producer/cart/bulk-add-billboard/`,
  },
};

// ─── Shared Types ────────────────────────────────────

export interface ProducerCity {
  id: string;
  name: string;
}

export interface ProducerState {
  id: string;
  name: string;
  cities?: ProducerCity[];
}

export interface ProducerMediaType {
  id: string;
  name: string;
}

export interface ProducerMedia {
  name: string;
  image: string | null;
}

export interface ProducerAreaType {
  id: string;
  name: string;
}

export interface ProducerLocationDetails {
  address_1: string;
  address_2?: string;
  area: string;
  landmark?: string;
  city: ProducerCity;
  state: ProducerState;
  latitude: string;
  longitude: string;
  area_type: ProducerAreaType;
  daily_impression: number;
  monthly_impression: number;
  yearly_impression: number;
  traffic_density: string;
}

export interface ProducerPriceDetails {
  example_days: number;
  base_rental: number;
  base_rental_total: number;
  discount_percentage: number;
  discount: number;
  printing_amount: number;
  printing_total: number;
  installation: number;
  maintenance: number;
  sub_total: number;
  tax_percentage: number;
  tax_amount: number;
  grand_total: number;
  duration_pricing?: {
    id: string;
    days: number;
    discount_percentage: string;
  }[];
  error?: string;
}

export interface ProducerMediaFile {
  id: string;
  file: string;
  file_type?: string;
}

// ─── List Item (from billboard-listing) ──────────────

export interface ProducerBillboardListItem {
  id: string;
  media: ProducerMedia;
  media_type?: { id: string; name: string } | null;
  name: string;
  description: string;
  width: string | null;
  height: string | null;
  total_area: string | null;
  base_price: string | null;
  visibility: string;
  current_status: string;
  location_details: ProducerLocationDetails | null;
  price_details: ProducerPriceDetails | { error: string };
  media_files: ProducerMediaFile[];
  created_at: string;
}

// ─── Detail Item (from hoardings/:id) ────────────────

export interface ProducerHoardingDetail extends ProducerBillboardListItem {
  material_type?: { id: string; name: string } | null;
  frame_type?: { id: string; name: string } | null;
  special_features?: { id: string; name: string }[];
  hoarding_details?: {
    lighting_type: string;
    hoarding_type: string;
    light_type: string;
    num_of_lights: number | null;
    pixel_pitch: string | null;
    led_source: string | null;
    color_temp: string | null;
    light_display: string | null;
    height_from_ground: string;
    viewing_distance: string;
    viewing_angle: string;
  };
}

// ─── Listing Params ──────────────────────────────────

export interface BillboardListingParams {
  city?: string[];
  state?: string[];
  area_type?: string;
  media_type?: string;
  status?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

// ─── API Response Wrapper ────────────────────────────

interface PaginatedResponse<T> {
  links: { next: string; previous: string };
  page: { previous: number | null; next: number | null };
  count: number;
  total_count: number;
  results: T[];
}

interface ApiResponse<T> {
  status_code: number;
  status: boolean;
  message: string;
  data: T;
}

// ─── Helpers ─────────────────────────────────────────

async function authFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options?.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.message || err.detail || `HTTP ${res.status}: ${res.statusText}`
    );
  }

  return res.json();
}

// ─── API Methods ─────────────────────────────────────

export const hoardingProducerAPI = {
  /**
   * GET billboard listing with optional city/state filters
   */
  async getBillboardListing(
    params?: BillboardListingParams
  ): Promise<PaginatedResponse<ProducerBillboardListItem>> {
    const url = new URL(PRODUCER_ENDPOINTS.billboardListing);

    if (params?.city?.length) {
      params.city.forEach((c) => url.searchParams.append('city', c));
    }
    if (params?.state?.length) {
      params.state.forEach((s) => url.searchParams.append('state', s));
    }
    if (params?.area_type) url.searchParams.set('area_type', params.area_type);
    if (params?.status) url.searchParams.set('status', params.status);
    if (params?.search) url.searchParams.set('search', params.search);
    if (params?.page) url.searchParams.set('page', String(params.page));
    if (params?.page_size)
      url.searchParams.set('page_size', String(params.page_size));

    const resp = await authFetch<ApiResponse<PaginatedResponse<ProducerBillboardListItem>>>(
      url.toString()
    );
    return resp.data;
  },

  /**
   * GET single hoarding detail by ID
   */
  async getHoardingDetail(id: string): Promise<ProducerHoardingDetail> {
    const resp = await authFetch<ApiResponse<ProducerHoardingDetail>>(
      PRODUCER_ENDPOINTS.hoardingDetail(id)
    );
    return resp.data;
  },

  /**
   * GET compare hoardings (pass billboard IDs)
   */
  async compareHoardings(
    ids: string[]
  ): Promise<ProducerHoardingDetail[]> {
    const url = new URL(PRODUCER_ENDPOINTS.compare);
    ids.forEach((id) => url.searchParams.append('bill_board', id));

    const resp = await authFetch<ApiResponse<ProducerHoardingDetail[]>>(
      url.toString()
    );
    return resp.data;
  },

  /**
   * GET cities list
   */
  async getCities(): Promise<ProducerCity[]> {
    const resp = await authFetch<any>(
      `${PRODUCER_ENDPOINTS.cities}?paginate=False`
    );
    const d = resp?.data?.results || resp?.results || resp?.data || resp || [];
    return Array.isArray(d) ? d : [];
  },

  /**
   * GET media types list (Hoarding, Bus Shelter, Digital OOH, etc.)
   */
  async getMediaTypes(): Promise<ProducerMediaType[]> {
    const resp = await authFetch<any>(
      `${PRODUCER_ENDPOINTS.mediaTypes}?paginate=False`
    );
    const d = resp?.data?.results || resp?.results || resp?.data || resp || [];
    return Array.isArray(d) ? d : [];
  },

  /**
   * GET states list
   */
  async getStates(): Promise<ProducerState[]> {
    const resp = await authFetch<any>(
      `${PRODUCER_ENDPOINTS.states}?paginate=False`
    );
    const d = resp?.data?.results || resp?.results || resp?.data || resp || [];
    return Array.isArray(d) ? d : [];
  },

  // ─── Cart Methods ─────────────────────────────────

  /**
   * POST add single billboard to cart
   * Payload: { item_type: "billboard", bill_board: "<uuid>" }
   */
  async addToCart(billboardId: string): Promise<{ cart_item_id: string }> {
    const resp = await authFetch<ApiResponse<{ cart_item_id: string }>>(
      PRODUCER_ENDPOINTS.cart.base,
      {
        method: 'POST',
        body: JSON.stringify({
          item_type: 'billboard',
          bill_board: billboardId,
        }),
      }
    );
    return resp.data;
  },

  /**
   * POST bulk add billboards to cart
   * Payload: { item_type: "billboard", billboards: [{ bill_board: "<uuid>" }, ...] }
   */
  async bulkAddToCart(
    billboardIds: string[]
  ): Promise<{ message: string; cart_item_ids: string[] }> {
    const resp = await authFetch<{
      status: boolean;
      message: string;
      cart_item_ids: string[];
    }>(PRODUCER_ENDPOINTS.cart.bulkAdd, {
      method: 'POST',
      body: JSON.stringify({
        item_type: 'billboard',
        billboards: billboardIds.map((id) => ({ bill_board: id })),
      }),
    });
    return resp;
  },

  /**
   * GET cart list — returns all cart items with billboard details
   */
  async getCartList(): Promise<ProducerCartData> {
    const resp = await authFetch<ApiResponse<ProducerCartData>>(
      PRODUCER_ENDPOINTS.cart.base
    );
    return resp.data;
  },

  /**
   * GET single cart item detail
   */
  async getCartItem(cartItemId: string): Promise<any> {
    const resp = await authFetch<ApiResponse<any>>(
      PRODUCER_ENDPOINTS.cart.getById(cartItemId)
    );
    return resp.data;
  },

  /**
   * DELETE cart item
   */
  async removeFromCart(cartItemId: string): Promise<void> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(PRODUCER_ENDPOINTS.cart.getById(cartItemId), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok && res.status !== 404) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
  },
}

// ─── Cart Response Types ─────────────────────────────

export interface ProducerCartItem {
  cart: {
    id: string;
    item: {
      id: string;
      media: any[];
      billboard: string;
      location_details: ProducerLocationDetails | null;
      current_status: string;
      hoarding_details?: any;
      price_details?: ProducerPriceDetails | { error: string };
    };
  };
  sub_total: number;
  tax: number;
  total: number;
}

export interface ProducerCartData {
  items: ProducerCartItem[];
  sub_total: number;
  total_tax: number;
  grand_total: number;
}