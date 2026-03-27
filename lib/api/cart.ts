// lib/api/cart.ts

import { API_ENDPOINTS, API_BASE_URL, getAuthToken } from './config';

const CART_BASE           = `${API_BASE_URL}/api/cart/producer/cart/`;
const CART_BULK_BILLBOARD = `${API_BASE_URL}/api/cart/producer/cart/bulk-add-billboard/`;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CartItem {
  id: string | number;
  item_type?: 'print' | 'broadcast' | 'billboard' | 'socialmedia' | 'seo' | 'printmaster';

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

  // Radio / Broadcast fields
  radio_id?: string | number;
  radio_name?: string;
  radio_description?: string;
  time_slot_id?: string | number;
  time_slot_display?: string;
  ad_time_slot?: string | number;
  duration?: number;

  // Billboard fields
  bill_board?: string;           // raw key used by printmaster too
  billboard_id?: string;
  billboard_name?: string;
  billboard_location?: string;
  billboard_city?: string;
  billboard_status?: string;
  billboard_area_type?: string;
  billboard_grand_total?: number;
  billboard_price_details?: any;

  // Social Media fields
  socialmedia_ad_id?: string;
  socialmedia_ad_name?: string;
  socialmedia_agency_id?: string;
  socialmedia_agency_name?: string;
  socialmedia_agency_image?: string | null;
  socialmedia_description?: string;
  socialmedia_platforms?: string[];

  // SEO / Public Presence fields
  seo_service_id?: string;
  seo_service_name?: string;
  seo_category?: string;
  seo_platform?: string;
  seo_agency_id?: string;
  seo_agency_name?: string;
  seo_agency_image?: string | null;
  seo_addons?: Array<{ id: string; name: string; quantity: number }>;

  // Print Master fields (Poster / Flex / Standee / Merch / ID Card)
  media_asset?: string;                  // asset id for poster/merch/id-card/clothing
  printmaster_type?: string;             // "poster" | "flex" | "standee" | "merch"
  printmaster_category?: string;         // "clothing" | "awards" | "id-card"
  printmaster_name?: string;
  printmaster_adformat_id?: string;
  printmaster_adformat_name?: string;
  printmaster_min_quantity?: number;
  printmaster_min_amount?: number;

  [key: string]: any;
}

export interface CartItemCreate {
  base_price: number;
  item_type?: 'print' | 'broadcast' | 'billboard' | 'socialmedia' | 'seo' | 'printmaster';
  selected_days?: string[];
  insertions?: number;

  // Print fields
  newspaper_id?: string | number;
  newspaper_name?: string;
  newspaper_description?: string;
  format_id?: string | number;
  format_display?: string;
  position_id?: string | number;
  position_display?: string;

  // Broadcast fields
  radio_id?: string | number;
  radio_name?: string;
  radio_description?: string;
  time_slot_id?: string | number;
  time_slot_display?: string;
  duration?: number;

  // Billboard fields
  billboard_id?: string;
  billboard_name?: string;

  // Social Media fields
  socialmedia_ad?: string;

  // SEO fields
  seo_service?: string;
  seo_addons?: Array<{ add_on: string; quantity: number }>;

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

// ─── Price Calculators ────────────────────────────────────────────────────────

const DAY_MULTIPLIERS: Record<string, number> = {
  Mon: 1.0, Tue: 1.0, Wed: 1.05, Thu: 1.10, Fri: 1.15, Sat: 1.25, Sun: 1.40,
};

export function calculateCartItemPrice(
  basePrice: number,
  formatDisplay: string,
  positionDisplay: string,
  days: string[],
  insertions = 1,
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
  const subtotal          = Math.round(calculated_price * insertions);
  const gst               = Math.round(subtotal * 0.18);
  return { calculated_price, subtotal, gst, total: subtotal + gst };
}

export function calculateRadioCartItemPrice(
  basePrice: number,
  duration: number,
  days: string[],
  insertions = 1,
): { calculated_price: number; subtotal: number; gst: number; total: number } {
  const durationMultiplier = duration / 30;
  let pricePerInsertion = 0;
  days.forEach((day) => {
    pricePerInsertion += basePrice * durationMultiplier * (DAY_MULTIPLIERS[day] || 1);
  });
  const calculated_price = Math.round(pricePerInsertion);
  const subtotal          = Math.round(calculated_price * insertions);
  const gst               = Math.round(subtotal * 0.18);
  return { calculated_price, subtotal, gst, total: subtotal + gst };
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

async function verifyMediaExists(
  mediaId: string,
  itemType: 'print' | 'broadcast',
): Promise<boolean> {
  try {
    const token = await getAuthToken();
    if (!token) return false;
    const endpoint =
      itemType === 'broadcast'
        ? API_ENDPOINTS.radio.details(mediaId)
        : API_ENDPOINTS.newsAgency.getDetails(mediaId);
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    return response.ok;
  } catch {
    return false;
  }
}

// ─── Tax helper ───────────────────────────────────────────────────────────────

function resolveGst(rawTax: any, subtotal: number): number {
  if (typeof rawTax !== 'number') return 0;
  if (rawTax <= 100) return Math.round(subtotal * rawTax / 100);
  return Math.round(rawTax);
}

// ─── Unified normalizer ───────────────────────────────────────────────────────

function normalizeAllCartItems(data: any): CartSummary {
  let rawItems: any[] = [];
  if (data?.data?.items && Array.isArray(data.data.items)) {
    rawItems = data.data.items;
  } else if (Array.isArray(data?.items)) {
    rawItems = data.items;
  }

  const items: CartItem[] = rawItems
    .map((raw: any): CartItem | null => {
      const cartObj  = raw.cart || raw;
      const id       = cartObj.id;
      if (!id) return null;

      const itemData = cartObj.item || {};

      // ── Print Master ────────────────────────────────────────────────────
      // Detection: item_type === "printmaster" OR has "media_asset" key
      const isPrintMaster =
        cartObj.item_type === 'printmaster' ||
        !!itemData.media_asset              ||
        !!cartObj.media_asset;

      if (isPrintMaster) {
        const asset    = itemData.media_asset   || cartObj.media_asset   || {};
        const format   = itemData.ad_format     || cartObj.ad_format     || {};
        const subtotal = raw.sub_total          ?? 0;
        const gst      = resolveGst(raw.tax, subtotal);
        const total    = raw.total              ?? subtotal + gst;

        return {
          id,
          item_type:                'printmaster',
          // asset id — used by isPrintMasterInCart
          media_asset:              typeof asset === 'object' ? asset.id   : asset,
          bill_board:               itemData.bill_board       || cartObj.bill_board || undefined,
          printmaster_name:         typeof asset === 'object' ? asset.name : undefined,
          printmaster_type:         typeof asset === 'object' ? asset.type : undefined,
          printmaster_category:     typeof asset === 'object' ? asset.category : undefined,
          printmaster_adformat_id:  typeof format === 'object' ? format.id   : format,
          printmaster_adformat_name:typeof format === 'object' ? format.name : undefined,
          printmaster_min_quantity: itemData.quantity         || cartObj.quantity  || undefined,
          subtotal,
          gst,
          total,
        };
      }

      // ── SEO / Public Presence ────────────────────────────────────────────
      const isSEO =
        (typeof itemData.service === 'object' && itemData.service !== null && itemData.service.id)
        || cartObj.item_type === 'seo';

      if (isSEO) {
        const svc    = itemData.service || {};
        const media  = itemData.media   || {};
        const addons: Array<{ id: string; name: string; quantity: number }> =
          Array.isArray(itemData.addons) ? itemData.addons : [];

        const subtotal = raw.sub_total ?? parseFloat(svc.base_package_price || '0');
        const gst      = resolveGst(raw.tax, subtotal);
        const total    = raw.total ?? subtotal + gst;

        return {
          id,
          item_type:        'seo',
          seo_service_id:   svc.id          || '',
          seo_service_name: svc.base_package_name || svc.platform?.name || 'SEO Service',
          seo_category:     svc.category?.name    || '',
          seo_platform:     svc.platform?.name    || '',
          seo_agency_id:    media.id              || '',
          seo_agency_name:  media.name            || '',
          seo_agency_image: media.image           ?? null,
          seo_addons:       addons,
          subtotal,
          gst,
          total,
        };
      }

      // ── Social Media ─────────────────────────────────────────────────────
      const isSocialMedia =
        !!itemData.ad_format_cart || cartObj.item_type === 'socialmedia';

      if (isSocialMedia) {
        const adFormat  = itemData.ad_format_cart || {};
        const media     = itemData.media          || {};
        const platforms = adFormat.platforms
          ? Object.values(adFormat.platforms).map(
              (p: any) => p.platform_name || p.platform_code || '',
            )
          : [];

        const subtotal = raw.sub_total ?? parseFloat(adFormat.total_price || '0');
        const gst      = resolveGst(raw.tax, subtotal);
        const total    = raw.total ?? subtotal + gst;

        return {
          id,
          item_type:                'socialmedia',
          socialmedia_ad_id:        adFormat.id          || '',
          socialmedia_ad_name:      adFormat.name        || 'Social Media Package',
          socialmedia_agency_id:    media.id             || '',
          socialmedia_agency_name:  media.name           || '',
          socialmedia_agency_image: media.image          ?? null,
          socialmedia_description:  adFormat.description || '',
          socialmedia_platforms:    platforms,
          subtotal,
          gst,
          total,
        };
      }

      // ── Billboard ────────────────────────────────────────────────────────
      const isBillboard =
        !!itemData.billboard || cartObj.item_type === 'billboard';

      if (isBillboard) {
        const loc          = itemData.location_details;
        const priceDetails = itemData.price_details;

        const subtotal = raw.sub_total ?? priceDetails?.sub_total ?? 0;
        const gst      =
          typeof raw.tax === 'number' && raw.tax <= 100
            ? priceDetails?.tax_amount ?? resolveGst(raw.tax, subtotal)
            : raw.tax ?? 0;
        const total = raw.total ?? priceDetails?.grand_total ?? 0;

        return {
          id,
          item_type:               'billboard',
          billboard_id:            itemData.billboard      || '',
          bill_board:              itemData.billboard      || '',
          billboard_name:          loc
            ? `${loc.area || ''}, ${loc.city?.name || ''}`
            : 'Billboard',
          billboard_location:      loc
            ? `${loc.address_1 || ''}, ${loc.area || ''}, ${loc.city?.name || ''}`
            : '',
          billboard_city:          loc?.city?.name         || '',
          billboard_status:        itemData.current_status || '',
          billboard_area_type:     loc?.area_type?.name    || '',
          billboard_grand_total:   priceDetails?.grand_total || 0,
          billboard_price_details: priceDetails,
          subtotal,
          gst,
          total,
        };
      }

      // ── Print / Broadcast ────────────────────────────────────────────────
      const item_type    = cartObj.item_type ?? 'print';
      const mediaData    = itemData.media    ?? {};
      const media_id     = typeof mediaData === 'object' ? mediaData.id              : mediaData;
      const media_name   = typeof mediaData === 'object' ? (mediaData.name ?? '')    : '';
      const media_desc   = typeof mediaData === 'object' ? (mediaData.description ?? '') : '';
      const selected_days: string[] = itemData.ad_day    ?? [];
      const insertions: number      = itemData.insertions ?? 1;
      const itemSubtotal = raw.sub_total ?? 0;
      const itemGst      = resolveGst(raw.tax, itemSubtotal);
      const itemTotal    = raw.total ?? itemSubtotal + itemGst;

      if (item_type === 'broadcast') {
        const ts = itemData.ad_time_slot ?? {};
        return {
          id,
          item_type:        'broadcast',
          radio_id:         media_id,    media:             media_id,
          radio_name:       media_name,  radio_description: media_desc,
          time_slot_id:     ts.id,       time_slot_display: ts.name ?? 'Morning',
          ad_time_slot:     ts.id,       duration:          itemData.duration ?? 30,
          selected_days,    ad_days:     selected_days,     insertions,
          base_price:       ts.price     ?? 0,
          subtotal: itemSubtotal, gst: itemGst, total: itemTotal,
        };
      }

      // default → print
      const fmt = itemData.ad_format   ?? {};
      const pos = itemData.ad_position ?? {};
      return {
        id,
        item_type:             'print',
        newspaper_id:          media_id,   media:                 media_id,
        newspaper_name:        media_name, newspaper_description: media_desc,
        format_id:             fmt.id,     format_display:        fmt.name ?? 'Half Page',
        ad_format:             fmt.id,
        position_id:           pos.id,     position_display:      pos.name ?? 'Main',
        ad_position:           pos.id,
        selected_days,         ad_days:    selected_days,         insertions,
        base_price:            fmt.price   ?? 0,
        subtotal: itemSubtotal, gst: itemGst, total: itemTotal,
      };
    })
    .filter((item): item is CartItem => item !== null);

  const subtotal = data?.data?.sub_total   ?? items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const gst      = data?.data?.total_tax   ?? items.reduce((s, i) => s + (i.gst     || 0), 0);
  const total    = data?.data?.grand_total ?? items.reduce((s, i) => s + (i.total   || 0), 0);

  return {
    items,
    total_items: items.length,
    subtotal:    Math.round(subtotal),
    gst:         Math.round(gst),
    total:       Math.round(total),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CART API
// ═══════════════════════════════════════════════════════════════════════════════

export const cartAPI = {

  // ── GET all items ──────────────────────────────────────────────────────────
  async getAll(): Promise<CartSummary> {
    try {
      const token = await getAuthToken();
      if (!token) return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };

      const response = await fetch(CART_BASE, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        if (response.status === 401)
          return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
        console.warn(`⚠️ Cart API returned ${response.status} — returning empty cart.`);
        return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
      }

      const data = await response.json();
      try {
        return normalizeAllCartItems(data);
      } catch (normalizeError) {
        console.error('❌ Error normalizing cart data:', normalizeError);
        return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
      }
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
    }
  },

  async getById(id: string | number): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      if (!token) return null;
      const response = await fetch(`${CART_BASE}${id}/`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        const data = await response.json();
        return data?.data || data;
      }
      return null;
    } catch {
      return null;
    }
  },

  // ── Add SEO service + optional add-ons ────────────────────────────────────
  async addSEO(
    serviceId: string,
    addOns: Array<{ add_on: string; quantity: number }> = [],
  ): Promise<{ cart_item_id: string }> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const body: any = { item_type: 'seo', seo_service: serviceId };
    if (addOns.length > 0) body.seo_addons = addOns;

    const response = await fetch(CART_BASE, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });

    const text = await response.text();
    if (!response.ok) {
      let err: any = {};
      try { err = JSON.parse(text); } catch { err = { message: text }; }
      throw new Error(err.message || err.detail || `Failed to add SEO to cart: ${response.status}`);
    }

    const data = JSON.parse(text);
    return { cart_item_id: data?.data?.cart_item_id || data?.data?.id || '' };
  },

  // ── Add Social Media package ───────────────────────────────────────────────
  async addSocialMedia(adId: string): Promise<{ cart_item_id: string }> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(CART_BASE, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify({ item_type: 'socialmedia', socialmedia_ad: adId }),
    });

    const text = await response.text();
    if (!response.ok) {
      let err: any = {};
      try { err = JSON.parse(text); } catch { err = { message: text }; }
      throw new Error(err.message || err.detail || `Failed to add to cart: ${response.status}`);
    }

    const data = JSON.parse(text);
    return { cart_item_id: data?.data?.cart_item_id || data?.data?.id || '' };
  },

  // ── Add Billboard ──────────────────────────────────────────────────────────
  async addBillboard(billboardId: string): Promise<{ cart_item_id: string }> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(CART_BASE, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify({ item_type: 'billboard', bill_board: billboardId }),
    });

    const text = await response.text();
    if (!response.ok) {
      let err: any = {};
      try { err = JSON.parse(text); } catch { err = { message: text }; }
      throw new Error(err.message || err.detail || `Failed to add to cart: ${response.status}`);
    }

    const data = JSON.parse(text);
    return {
      cart_item_id:
        data?.data?.cart_item_id || data?.cart_item_id || data?.data?.id || '',
    };
  },

  // ── Bulk Add Billboards ────────────────────────────────────────────────────
  async bulkAddBillboards(
    billboardIds: string[],
  ): Promise<{ message: string; cart_item_ids: string[] }> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(CART_BULK_BILLBOARD, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        item_type:  'billboard',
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

  // ── Create Print / Broadcast (2-step flow) ────────────────────────────────
  async create(item: CartItemCreate): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated. Please log in first.');

      const itemType = item.item_type || (item.radio_id ? 'broadcast' : 'print');
      const mediaId  = String(
        itemType === 'broadcast' ? item.radio_id : item.newspaper_id,
      ).trim();

      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(mediaId)) {
        throw new Error(
          `Invalid ${itemType === 'broadcast' ? 'Radio' : 'Newspaper'} ID format.`,
        );
      }

      const mediaExists = await verifyMediaExists(
        mediaId,
        itemType as 'print' | 'broadcast',
      );
      if (!mediaExists) {
        throw new Error(
          `The ${itemType === 'broadcast' ? 'radio station' : 'newspaper'} does not exist in the database.`,
        );
      }

      // Step 1 — create skeleton
      const createRes = await fetch(API_ENDPOINTS.cart.create, {
        method:  'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body:    JSON.stringify({ item_type: itemType, media: mediaId }),
      });

      const createText = await createRes.text();
      if (!createRes.ok) {
        let errorData: any;
        try { errorData = JSON.parse(createText); } catch { errorData = { message: createText }; }
        if (errorData.media && Array.isArray(errorData.media)) {
          throw new Error(`Media validation failed: ${errorData.media[0]}`);
        }
        throw new Error(
          errorData.message || `Failed to create cart item: ${createRes.status}`,
        );
      }

      const createData = JSON.parse(createText);
      const cartItemId =
        createData?.data?.cart_item_id ||
        createData?.data?.id           ||
        createData?.cart_item_id;
      if (!cartItemId) throw new Error('No cart item ID returned from server');

      // Step 2 — PATCH details
      const updatePayload: any = {};
      if (itemType === 'broadcast') {
        if (item.time_slot_id) updatePayload.ad_time_slot = String(item.time_slot_id).trim();
        if (item.duration)     updatePayload.duration     = item.duration;
      } else {
        if (item.format_id)   updatePayload.ad_format   = String(item.format_id).trim();
        if (item.position_id) updatePayload.ad_position = String(item.position_id).trim();
      }
      if (item.selected_days?.length)             updatePayload.ad_days    = item.selected_days;
      if (item.insertions && item.insertions > 0) updatePayload.insertions = item.insertions;

      if (Object.keys(updatePayload).length > 0) {
        await fetch(API_ENDPOINTS.cart.update(cartItemId), {
          method:  'PATCH',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body:    JSON.stringify(updatePayload),
        });
      }

      const pricing =
        itemType === 'broadcast'
          ? calculateRadioCartItemPrice(
              item.base_price, item.duration || 30,
              item.selected_days || [], item.insertions || 1,
            )
          : calculateCartItemPrice(
              item.base_price,
              item.format_display   || 'half page',
              item.position_display || 'main',
              item.selected_days    || [], item.insertions || 1,
            );

      const completeItem: CartItem = {
        id:               cartItemId,
        item_type:        itemType,
        media:            mediaId,
        selected_days:    item.selected_days,
        ad_days:          item.selected_days,
        insertions:       item.insertions || 1,
        base_price:       item.base_price,
        calculated_price: pricing.calculated_price,
        subtotal:         pricing.subtotal,
        gst:              pricing.gst,
        total:            pricing.total,
      };

      if (itemType === 'broadcast') {
        Object.assign(completeItem, {
          radio_id:          item.radio_id,
          radio_name:        item.radio_name,
          radio_description: item.radio_description,
          time_slot_id:      item.time_slot_id,
          time_slot_display: item.time_slot_display,
          duration:          item.duration,
        });
      } else {
        Object.assign(completeItem, {
          newspaper_id:          item.newspaper_id,
          newspaper_name:        item.newspaper_name,
          newspaper_description: item.newspaper_description,
          format_id:             item.format_id,
          format_display:        item.format_display,
          position_id:           item.position_id,
          position_display:      item.position_display,
        });
      }

      return completeItem;
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      throw error;
    }
  },

  async update(
    id: string | number,
    updates: CartItemUpdate,
  ): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated.');

      const payload: any = {};
      if (updates.ad_format    !== undefined) payload.ad_format    = String(updates.ad_format).trim();
      if (updates.ad_position  !== undefined) payload.ad_position  = String(updates.ad_position).trim();
      if (updates.ad_time_slot !== undefined) payload.ad_time_slot = String(updates.ad_time_slot).trim();
      if (updates.duration     !== undefined) payload.duration     = updates.duration;
      if (updates.ad_days      !== undefined) payload.ad_days      = updates.ad_days;
      if (updates.insertions   !== undefined) payload.insertions   = updates.insertions;

      const response = await fetch(API_ENDPOINTS.cart.update(id), {
        method:  'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        return data?.data || data;
      }
      return null;
    } catch {
      return null;
    }
  },

  // ── Delete — handles all item types ───────────────────────────────────────
  async delete(id: string | number): Promise<boolean> {
    if (!id) return false;
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated.');

      const response = await fetch(`${CART_BASE}${id}/`, {
        method:  'DELETE',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (response.ok || response.status === 204) return true;

      // Fallback to legacy endpoint
      if (response.status === 404) {
        const fallback = await fetch(API_ENDPOINTS.cart.delete(id), {
          method:  'DELETE',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        return fallback.ok || fallback.status === 204 || fallback.status === 404;
      }

      return false;
    } catch {
      return false;
    }
  },

  async clear(): Promise<boolean> {
    try {
      const cart = await this.getAll();
      if (cart.items.length === 0) return true;
      const results = await Promise.all(cart.items.map((item) => this.delete(item.id)));
      return results.every((r) => r);
    } catch {
      return false;
    }
  },
};