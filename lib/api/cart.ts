// lib/api/cart.ts — WITH BILLBOARD SUPPORT

import { API_ENDPOINTS, API_BASE_URL, getAuthToken } from './config';

// ─── Billboard Cart Endpoints ────────────────────────
const BILLBOARD_CART_ENDPOINTS = {
  base: `${API_BASE_URL}/api/cart/producer/cart/`,
  getById: (id: string) => `${API_BASE_URL}/api/cart/producer/cart/${id}/`,
  bulkAdd: `${API_BASE_URL}/api/cart/producer/cart/bulk-add-billboard/`,
};

export interface CartItem {
  id: string | number;
  item_type?: 'print' | 'broadcast' | 'billboard';

  // Print fields
  newspaper_id?: string | number;
  media?: string | number;
  newspaper_name?: string;
  newspaper_description?: string;
  format?: string;
  format_id?: string | number;
  format_display?: string;
  ad_format?: string | number;
  position?: string;
  position_id?: string | number;
  position_display?: string;
  ad_position?: string | number;
  selected_days?: string[];
  ad_days?: string[];
  date?: string;
  insertions?: number;
  quantity?: number;
  base_price?: number;
  calculated_price?: number;
  price?: number;
  subtotal?: number;
  gst?: number;
  total?: number;
  created_at?: string;
  updated_at?: string;

  // Radio fields
  radio_id?: string | number;
  radio_name?: string;
  radio_description?: string;
  time_slot_id?: string | number;
  time_slot_display?: string;
  ad_time_slot?: string | number;
  duration?: number;

  // Billboard fields
  billboard_id?: string;
  billboard_name?: string;
  billboard_location?: string;
  billboard_city?: string;
  billboard_status?: string;
  billboard_area_type?: string;
  billboard_grand_total?: number;
  billboard_price_details?: any;

  [key: string]: any;
}

export interface CartItemCreate {
  newspaper_id?: string | number;
  newspaper_name?: string;
  newspaper_description?: string;
  format_id?: string | number;
  format_display?: string;
  position_id?: string | number;
  position_display?: string;
  selected_days?: string[];
  insertions?: number;
  base_price: number;
  item_type?: 'print' | 'broadcast' | 'billboard';

  // Radio fields
  radio_id?: string | number;
  radio_name?: string;
  radio_description?: string;
  time_slot_id?: string | number;
  time_slot_display?: string;
  duration?: number;

  // Billboard fields
  billboard_id?: string;
  billboard_name?: string;

  [key: string]: any;
}

export interface CartItemUpdate {
  ad_format?: string | number;
  ad_position?: string | number;
  ad_days?: string[];
  insertions?: number;
  quantity?: number;
  ad_time_slot?: string | number;
  duration?: number;
  [key: string]: any;
}

export interface CartSummary {
  items: CartItem[];
  total_items: number;
  subtotal: number;
  gst: number;
  total: number;
}

const DAY_MULTIPLIERS: Record<string, number> = {
  Mon: 1.0, Tue: 1.0, Wed: 1.05, Thu: 1.10, Fri: 1.15, Sat: 1.25, Sun: 1.40,
};

export function calculateCartItemPrice(
  basePrice: number, formatDisplay: string, positionDisplay: string,
  days: string[], insertions: number = 1
): { calculated_price: number; subtotal: number; gst: number; total: number } {
  let formatMultiplier = 1;
  const fl = formatDisplay.toLowerCase();
  if (fl.includes('full page') || fl.includes('full')) formatMultiplier = 2;
  else if (fl.includes('quarter')) formatMultiplier = 0.5;

  let positionMultiplier = 1;
  const pl = positionDisplay.toLowerCase();
  if (pl.includes('front') || pl.includes('font')) positionMultiplier = 1.5;
  else if (pl.includes('back')) positionMultiplier = 1.3;

  let pricePerInsertion = 0;
  days.forEach((day) => {
    pricePerInsertion += basePrice * formatMultiplier * positionMultiplier * (DAY_MULTIPLIERS[day] || 1);
  });

  const calculated_price = Math.round(pricePerInsertion);
  const subtotal = Math.round(calculated_price * insertions);
  const gst = Math.round(subtotal * 0.18);
  return { calculated_price, subtotal, gst, total: subtotal + gst };
}

export function calculateRadioCartItemPrice(
  basePrice: number, duration: number, days: string[], insertions: number = 1
): { calculated_price: number; subtotal: number; gst: number; total: number } {
  const durationMultiplier = duration / 30;
  let pricePerInsertion = 0;
  days.forEach((day) => {
    pricePerInsertion += basePrice * durationMultiplier * (DAY_MULTIPLIERS[day] || 1);
  });
  const calculated_price = Math.round(pricePerInsertion);
  const subtotal = Math.round(calculated_price * insertions);
  const gst = Math.round(subtotal * 0.18);
  return { calculated_price, subtotal, gst, total: subtotal + gst };
}

// Helper — verify media
async function verifyMediaExists(mediaId: string, itemType: 'print' | 'broadcast'): Promise<boolean> {
  try {
    const token = await getAuthToken();
    if (!token) return false;
    const endpoint = itemType === 'broadcast'
      ? API_ENDPOINTS.radio.details(mediaId)
      : API_ENDPOINTS.newsAgency.getDetails(mediaId);

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    return response.ok;
  } catch { return false; }
}

// ─── Unified normalizer — handles all item types from single endpoint ─

function normalizeAllCartItems(data: any): CartSummary {
  let rawItems: any[] = [];
  if (data?.data?.items && Array.isArray(data.data.items)) {
    rawItems = data.data.items;
  } else if (Array.isArray(data?.items)) {
    rawItems = data.items;
  }

  const items: CartItem[] = rawItems.map((raw: any): CartItem | null => {
    const cartObj = raw.cart || raw;
    const id = cartObj.id;
    if (!id) return null;

    const itemData = cartObj.item || {};

    // Detect item type: billboard items have a "billboard" field, media items have "media" object
    const isBillboard = !!itemData.billboard || cartObj.item_type === 'billboard';

    if (isBillboard) {
      // Billboard item
      const loc = itemData.location_details;
      const priceDetails = itemData.price_details;

      return {
        id,
        item_type: 'billboard' as const,
        billboard_id: itemData.billboard || '',
        billboard_name: loc ? `${loc.area || ''}, ${loc.city?.name || ''}` : 'Billboard',
        billboard_location: loc ? `${loc.address_1 || ''}, ${loc.area || ''}, ${loc.city?.name || ''}` : '',
        billboard_city: loc?.city?.name || '',
        billboard_status: itemData.current_status || '',
        billboard_area_type: loc?.area_type?.name || '',
        billboard_grand_total: priceDetails?.grand_total || 0,
        billboard_price_details: priceDetails,
        subtotal: raw.sub_total ?? priceDetails?.sub_total ?? 0,
        gst: typeof raw.tax === 'number' && raw.tax < 100 ? priceDetails?.tax_amount ?? 0 : raw.tax ?? 0,
        total: raw.total ?? priceDetails?.grand_total ?? 0,
      };
    } else {
      // Print or broadcast item
      const item_type = cartObj.item_type ?? 'print';
      const mediaData = itemData.media ?? {};
      const media_id = typeof mediaData === 'object' ? mediaData.id : mediaData;
      const media_name = typeof mediaData === 'object' ? (mediaData.name ?? '') : '';
      const media_description = typeof mediaData === 'object' ? (mediaData.description ?? '') : '';
      const selected_days: string[] = itemData.ad_day ?? [];
      const insertions: number = itemData.insertions ?? 1;
      const itemSubtotal: number = raw.sub_total ?? 0;
      const itemGst: number = raw.tax ?? 0;
      const itemTotal: number = raw.total ?? itemSubtotal + itemGst;

      if (item_type === 'broadcast') {
        const timeSlotData = itemData.ad_time_slot ?? {};
        return {
          id, item_type: 'broadcast',
          radio_id: media_id, media: media_id,
          radio_name: media_name, radio_description: media_description,
          time_slot_id: timeSlotData.id, time_slot_display: timeSlotData.name ?? 'Morning',
          ad_time_slot: timeSlotData.id, duration: itemData.duration ?? 30,
          selected_days, ad_days: selected_days, insertions,
          base_price: timeSlotData.price ?? 0,
          subtotal: itemSubtotal, gst: itemGst, total: itemTotal,
        };
      } else {
        const formatData = itemData.ad_format ?? {};
        const positionData = itemData.ad_position ?? {};
        return {
          id, item_type: 'print',
          newspaper_id: media_id, media: media_id,
          newspaper_name: media_name, newspaper_description: media_description,
          format_id: formatData.id, format_display: formatData.name ?? 'Half Page',
          ad_format: formatData.id,
          position_id: positionData.id, position_display: positionData.name ?? 'Main',
          ad_position: positionData.id,
          selected_days, ad_days: selected_days, insertions,
          base_price: formatData.price ?? 0,
          subtotal: itemSubtotal, gst: itemGst, total: itemTotal,
        };
      }
    }
  }).filter((item): item is CartItem => item !== null);

  const subtotal = data?.data?.sub_total ?? items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const gst = data?.data?.total_tax ?? items.reduce((s, i) => s + (i.gst || 0), 0);
  const total = data?.data?.grand_total ?? items.reduce((s, i) => s + (i.total || 0), 0);

  return {
    items,
    total_items: items.length,
    subtotal: Math.round(subtotal),
    gst: Math.round(gst),
    total: Math.round(total),
  };
}

// ─── Normalize billboard cart items from producer API ─

function normalizeBillboardCartItems(data: any): CartSummary {
  let rawItems: any[] = [];
  if (data?.data?.items && Array.isArray(data.data.items)) {
    rawItems = data.data.items;
  } else if (Array.isArray(data?.items)) {
    rawItems = data.items;
  }

  const items: CartItem[] = rawItems.map((raw: any): CartItem => {
    const cartObj = raw.cart || raw;
    const id = cartObj.id;
    const itemData = cartObj.item || {};
    const loc = itemData.location_details;
    const priceDetails = itemData.price_details;
    const hoardingDetails = itemData.hoarding_details;

    return {
      id,
      item_type: 'billboard',
      billboard_id: itemData.billboard || '',
      billboard_name: loc ? `${loc.area}, ${loc.city?.name || ''}` : 'Billboard',
      billboard_location: loc ? `${loc.address_1 || ''}, ${loc.area || ''}, ${loc.city?.name || ''}` : '',
      billboard_city: loc?.city?.name || '',
      billboard_status: itemData.current_status || '',
      billboard_area_type: loc?.area_type?.name || '',
      billboard_grand_total: priceDetails?.grand_total || 0,
      billboard_price_details: priceDetails,
      subtotal: raw.sub_total ?? 0,
      gst: raw.tax ?? 0,
      total: raw.total ?? 0,
    };
  }).filter((item) => item.id);

  const subtotal = data?.data?.sub_total ?? items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const gst = data?.data?.total_tax ?? items.reduce((s, i) => s + (i.gst || 0), 0);
  const total = data?.data?.grand_total ?? items.reduce((s, i) => s + (i.total || 0), 0);

  return {
    items,
    total_items: items.length,
    subtotal: Math.round(subtotal),
    gst: Math.round(gst),
    total: Math.round(total),
  };
}

// ─── Normalize print/broadcast cart items (existing) ─

function normalizeMediaCartItems(data: any): CartSummary {
  let rawItems: any[] = [];
  if (data?.data?.items && Array.isArray(data.data.items)) {
    rawItems = data.data.items;
  } else if (Array.isArray(data?.items)) {
    rawItems = data.items;
  }

  const items: CartItem[] = rawItems.map((raw: any): CartItem => {
    const id = raw.cart?.id ?? raw.id ?? null;
    const item_type = raw.cart?.item_type ?? 'print';
    const mediaData = raw.cart?.item?.media ?? {};
    const media_id = mediaData.id ?? raw.media;
    const media_name = mediaData.name ?? '';
    const media_description = mediaData.description ?? '';
    const selected_days: string[] = raw.cart?.item?.ad_day ?? [];
    const insertions: number = raw.cart?.item?.insertions ?? 1;
    const itemSubtotal: number = raw.sub_total ?? 0;
    const itemGst: number = raw.tax ?? 0;
    const itemTotal: number = raw.total ?? itemSubtotal + itemGst;

    if (item_type === 'broadcast') {
      const timeSlotData = raw.cart?.item?.ad_time_slot ?? {};
      return {
        id, item_type: 'broadcast',
        radio_id: media_id, media: media_id,
        radio_name: media_name, radio_description: media_description,
        time_slot_id: timeSlotData.id, time_slot_display: timeSlotData.name ?? 'Morning',
        ad_time_slot: timeSlotData.id, duration: raw.cart?.item?.duration ?? 30,
        selected_days, ad_days: selected_days, insertions,
        base_price: timeSlotData.price ?? 0,
        subtotal: itemSubtotal, gst: itemGst, total: itemTotal,
      };
    } else {
      const formatData = raw.cart?.item?.ad_format ?? {};
      const positionData = raw.cart?.item?.ad_position ?? {};
      return {
        id, item_type: 'print',
        newspaper_id: media_id, media: media_id,
        newspaper_name: media_name, newspaper_description: media_description,
        format_id: formatData.id, format_display: formatData.name ?? 'Half Page',
        ad_format: formatData.id,
        position_id: positionData.id, position_display: positionData.name ?? 'Main',
        ad_position: positionData.id,
        selected_days, ad_days: selected_days, insertions,
        base_price: formatData.price ?? 0,
        subtotal: itemSubtotal, gst: itemGst, total: itemTotal,
      };
    }
  }).filter((item) => item.id != null);

  const subtotal = data?.data?.sub_total ?? items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const gst = data?.data?.total_tax ?? items.reduce((s, i) => s + (i.gst || 0), 0);
  const total = data?.data?.grand_total ?? items.reduce((s, i) => s + (i.total || 0), 0);

  return { items, total_items: items.length, subtotal: Math.round(subtotal), gst: Math.round(gst), total: Math.round(total) };
}

// ═══════════════════════════════════════════════════════
// CART API
// ═══════════════════════════════════════════════════════

export const cartAPI = {
  /**
   * GET all cart items — single fetch, handles all item types (print, broadcast, billboard)
   * The producer cart endpoint /api/cart/producer/cart/ returns ALL item types
   */
  async getAll(): Promise<CartSummary> {
    try {
      const token = await getAuthToken();
      if (!token) return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };

      // Single fetch — the endpoint returns all item types
      const response = await fetch(BILLBOARD_CART_ENDPOINTS.base, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        if (response.status === 401) return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
        console.error('❌ Cart API failed:', response.status);
        return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
      }

      const data = await response.json();
      return normalizeAllCartItems(data);
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
    }
  },

  async getById(id: string | number): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      if (!token) return null;
      const response = await fetch(API_ENDPOINTS.cart.getById(id), {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (response.ok) { const data = await response.json(); return data?.data || data; }
      return null;
    } catch { return null; }
  },

  /**
   * Add billboard to cart — uses producer cart endpoint
   */
  async addBillboard(billboardId: string): Promise<{ cart_item_id: string }> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(BILLBOARD_CART_ENDPOINTS.base, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_type: 'billboard', bill_board: billboardId }),
    });

    const text = await response.text();
    if (!response.ok) {
      let err: any = {};
      try { err = JSON.parse(text); } catch { err = { message: text }; }
      throw new Error(err.message || err.detail || `Failed to add to cart: ${response.status}`);
    }

    const data = JSON.parse(text);
    return { cart_item_id: data?.data?.cart_item_id || data?.cart_item_id || data?.data?.id };
  },

  /**
   * Bulk add billboards to cart
   */
  async bulkAddBillboards(billboardIds: string[]): Promise<{ message: string; cart_item_ids: string[] }> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(BILLBOARD_CART_ENDPOINTS.bulkAdd, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item_type: 'billboard',
        billboards: billboardIds.map((id) => ({ bill_board: id })),
      }),
    });

    const text = await response.text();
    if (!response.ok) {
      let err: any = {};
      try { err = JSON.parse(text); } catch { err = { message: text }; }
      throw new Error(err.message || `Bulk add failed: ${response.status}`);
    }

    return JSON.parse(text);
  },

  /**
   * Create cart item — print/broadcast (existing flow)
   */
  async create(item: CartItemCreate): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated. Please log in first.');

      const itemType = item.item_type || (item.radio_id ? 'broadcast' : 'print');
      const mediaId = String(itemType === 'broadcast' ? item.radio_id : item.newspaper_id).trim();

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(mediaId)) {
        throw new Error(`Invalid ${itemType === 'broadcast' ? 'Radio' : 'Newspaper'} ID format.`);
      }

      const mediaExists = await verifyMediaExists(mediaId, itemType as 'print' | 'broadcast');
      if (!mediaExists) {
        throw new Error(`The ${itemType === 'broadcast' ? 'radio station' : 'newspaper'} does not exist in the database.`);
      }

      // Step 1: Create
      const createRes = await fetch(API_ENDPOINTS.cart.create, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_type: itemType, media: mediaId }),
      });

      const createText = await createRes.text();
      if (!createRes.ok) {
        let errorData: any;
        try { errorData = JSON.parse(createText); } catch { errorData = { message: createText }; }
        if (errorData.media && Array.isArray(errorData.media)) {
          throw new Error(`Media validation failed: ${errorData.media[0]}`);
        }
        throw new Error(errorData.message || `Failed to create cart item: ${createRes.status}`);
      }

      const createData = JSON.parse(createText);
      const cartItemId = createData?.data?.cart_item_id || createData?.data?.id || createData?.cart_item_id;
      if (!cartItemId) throw new Error('No cart item ID returned from server');

      // Step 2: Update with specifics
      const updatePayload: any = {};
      if (itemType === 'broadcast') {
        if (item.time_slot_id) updatePayload.ad_time_slot = String(item.time_slot_id).trim();
        if (item.duration) updatePayload.duration = item.duration;
      } else {
        if (item.format_id) updatePayload.ad_format = String(item.format_id).trim();
        if (item.position_id) updatePayload.ad_position = String(item.position_id).trim();
      }
      if (item.selected_days?.length) updatePayload.ad_days = item.selected_days;
      if (item.insertions && item.insertions > 0) updatePayload.insertions = item.insertions;

      if (Object.keys(updatePayload).length > 0) {
        await fetch(API_ENDPOINTS.cart.update(cartItemId), {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(updatePayload),
        });
      }

      let pricing;
      if (itemType === 'broadcast') {
        pricing = calculateRadioCartItemPrice(item.base_price, item.duration || 30, item.selected_days || [], item.insertions || 1);
      } else {
        pricing = calculateCartItemPrice(item.base_price, item.format_display || 'half page', item.position_display || 'main', item.selected_days || [], item.insertions || 1);
      }

      const completeItem: CartItem = {
        id: cartItemId, item_type: itemType, media: mediaId,
        selected_days: item.selected_days, ad_days: item.selected_days,
        insertions: item.insertions || 1, base_price: item.base_price,
        calculated_price: pricing.calculated_price, subtotal: pricing.subtotal, gst: pricing.gst, total: pricing.total,
      };

      if (itemType === 'broadcast') {
        Object.assign(completeItem, {
          radio_id: item.radio_id, radio_name: item.radio_name, radio_description: item.radio_description,
          time_slot_id: item.time_slot_id, time_slot_display: item.time_slot_display, duration: item.duration,
        });
      } else {
        Object.assign(completeItem, {
          newspaper_id: item.newspaper_id, newspaper_name: item.newspaper_name, newspaper_description: item.newspaper_description,
          format_id: item.format_id, format_display: item.format_display,
          position_id: item.position_id, position_display: item.position_display,
        });
      }

      return completeItem;
    } catch (error) { console.error('❌ Error adding to cart:', error); throw error; }
  },

  async update(id: string | number, updates: CartItemUpdate): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated.');

      const payload: any = {};
      if (updates.ad_format !== undefined) payload.ad_format = String(updates.ad_format).trim();
      if (updates.ad_position !== undefined) payload.ad_position = String(updates.ad_position).trim();
      if (updates.ad_time_slot !== undefined) payload.ad_time_slot = String(updates.ad_time_slot).trim();
      if (updates.duration !== undefined) payload.duration = updates.duration;
      if (updates.ad_days !== undefined) payload.ad_days = updates.ad_days;
      if (updates.insertions !== undefined) payload.insertions = updates.insertions;

      const response = await fetch(API_ENDPOINTS.cart.update(id), {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) { const data = await response.json(); return data?.data || data; }
      return null;
    } catch { return null; }
  },

  async delete(id: string | number): Promise<boolean> {
    if (!id) return false;
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated.');

      // Try billboard endpoint first, then media endpoint
      let response = await fetch(BILLBOARD_CART_ENDPOINTS.getById(String(id)), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (response.ok || response.status === 204) return true;

      // Fallback: try media cart endpoint
      if (response.status === 404) {
        response = await fetch(API_ENDPOINTS.cart.delete(id), {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        return response.ok || response.status === 204 || response.status === 404;
      }

      return false;
    } catch { return false; }
  },

  async clear(): Promise<boolean> {
    try {
      const cart = await this.getAll();
      if (cart.items.length === 0) return true;

      const results = await Promise.all(cart.items.map((item) => this.delete(item.id)));
      return results.every((r) => r);
    } catch { return false; }
  },
};