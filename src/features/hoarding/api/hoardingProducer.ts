// lib/api/hoardingProducer.ts
// Producer-side hoarding API — listing, detail, compare

'use client';

import apiClient from '@/lib/api-client';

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

// ─── API Methods ─────────────────────────────────────

export const hoardingProducerAPI = {
  async getBillboardListing(
    params?: BillboardListingParams
  ): Promise<PaginatedResponse<ProducerBillboardListItem>> {
    const res = await apiClient.get('/api/hoarding/producer/billboard-listing/', {
      params: {
        ...params,
        city: params?.city?.join(','),
        state: params?.state?.join(','),
      }
    }) as any;
    const data = res.data || res;
    return data;
  },

  async getHoardingDetail(id: string): Promise<ProducerHoardingDetail> {
    const res = await apiClient.get(`/api/hoarding/producer/hoardings/${id}/`) as any;
    const data = res.data || res;
    return data;
  },

  async compareHoardings(ids: string[]): Promise<ProducerHoardingDetail[]> {
    const res = await apiClient.get('/api/hoarding/producer/hoardings/compare/', {
      params: { bill_board: ids.join(',') }
    }) as any;
    const data = res.data || res;
    return data;
  },

  async getCities(): Promise<ProducerCity[]> {
    const res = await apiClient.get('/api/hoarding/city-list/', {
      params: { paginate: false }
    }) as any;
    const data = res.data || res;
    return data?.results || [];
  },

  async getMediaTypes(): Promise<ProducerMediaType[]> {
    const res = await apiClient.get('/api/hoarding/fields/media-type/', {
      params: { paginate: false }
    }) as any;
    const data = res.data || res;
    return data?.results || [];
  },

  async getStates(): Promise<ProducerState[]> {
    const res = await apiClient.get('/api/hoarding/state-list/', {
      params: { paginate: false }
    }) as any;
    const data = res.data || res;
    return data?.results || [];
  },

  // ─── Cart Methods ─────────────────────────────────

  async addToCart(billboardId: string): Promise<{ cart_item_id: string }> {
    const res = await apiClient.post('/api/cart/producer/cart/', {
      item_type: 'billboard',
      bill_board: billboardId,
    }) as any;
    const data = res.data || res;
    return data;
  },

  async bulkAddToCart(
    billboardIds: string[]
  ): Promise<{ message: string; cart_item_ids: string[] }> {
    const res = await apiClient.post('/api/cart/producer/cart/bulk-add-billboard/', {
      item_type: 'billboard',
      billboards: billboardIds.map((id) => ({ bill_board: id })),
    }) as any;
    const data = res.data || res;
    return data;
  },

  async getCartList(): Promise<ProducerCartData> {
    const res = await apiClient.get('/api/cart/producer/cart/') as any;
    const data = res.data || res;
    return data;
  },

  async getCartItem(cartItemId: string): Promise<any> {
    const res = await apiClient.get(`/api/cart/producer/cart/${cartItemId}/`) as any;
    const data = res.data || res;
    return data;
  },

  async removeFromCart(cartItemId: string): Promise<void> {
    await apiClient.delete(`/api/cart/producer/cart/${cartItemId}/`);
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
