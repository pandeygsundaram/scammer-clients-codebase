// lib/api/cart.ts

import apiClient from "@/lib/api-client";



export interface CartItem {
  id: string | number;
  item_type?: 'print' | 'broadcast' | 'billboard' | 'socialmedia' | 'seo' | 'cast_crew';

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
  booking_dates?: string[];
  ad_issue_price?: string[]; // For magazines, this will hold selected issue IDs instead of dates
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

  // Cast & Crew fields
  talent_id?: string;
  talent_name?: string;
  talent_image?: string | null;
  talent_location?: string;
  talent_type?: string;
  billing_rate_id?: string;
  billing_rate_type?: string;
  billing_rate_display?: string;
  from_date?: string;
  to_date?: string;
  category_name?: string;

  // Unified display fields (populated for every item type so the cart card
  // can render generically regardless of category).
  channel?: string;          // Cast / Crew / Equipment / Newspaper / ...
  package_name?: string;     // Daily Hire / Monthly / Complete Movie / ad format
  display_name?: string;
  display_image?: string | null;
  display_subtitle?: string;
  tax_percentage?: number;

  [key: string]: any;
}

export interface CartItemCreate {
  base_price: number;
  item_type?: 'print' | 'broadcast' | 'billboard' | 'socialmedia' | 'seo';
  selected_days?: string[];
  insertions?: number;
  booking_dates?: string[];
  ad_issue_price?: string[]; // For magazines, this will hold selected issue IDs instead of dates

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
  booking_dates?: string[];
  ad_issue_price?: string[]; // For magazines, this will hold selected issue IDs instead of dates
  duration?: number;
  [key: string]: any;
}

export interface CartSummary {
  items: CartItem[];
  total_items: number;
  subtotal: number;
  gst: number;
  total: number;
  cart_values?: {
    location?: string;
    from_date?: string;
    to_date?: string;
    latitude?: number;
    longitude?: number;
    call_sheet?: {
      name?: string;
      from_time?: string;
      to_time?: string;
    }
  }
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
    const endpoint = itemType === 'broadcast'
      ? `/api/broadcast-media/producer/details/${mediaId}/`
      : `/api/newspaper/newsagency-details/${mediaId}/`;

    await apiClient.get(endpoint);
    return true;
  } catch { return false; }
}

// ─── Tax helper ───────────────────────────────────────────────────────────────
// The API returns `tax` as a RATE (18) not an amount when it's < 100.
// Convert to actual GST amount given a subtotal.
function resolveGst(rawTax: any, subtotal: number): number {
  if (typeof rawTax !== 'number') return 0;
  // If tax looks like a percentage rate (0–100), compute the amount
  if (rawTax <= 100) return Math.round(subtotal * rawTax / 100);
  // Otherwise it's already the GST amount
  return Math.round(rawTax);
}

// Map a billing_rate.billing_type to the customer-facing package name shown on
// the cart card (per the Order Summary design).
function packageNameFromBilling(billingType?: string): string {
  switch ((billingType || '').toLowerCase()) {
    case 'per_day':
    case 'daily':
      return 'Daily Hire';
    case 'per_month':
    case 'monthly':
      return 'Monthly';
    case 'per_project':
    case 'project':
      return 'Complete Movie';
    default:
      return '';
  }
}

// Normalise a raw API category name into the channel label used for grouping
// and the per-card badge (Cast / Crew / Equipment / Newspaper / ...).
function channelLabel(rawName?: string): string {
  const n = (rawName || '').toLowerCase();
  if (n.includes('print') || n.includes('news')) return 'Newspaper';
  if (n.includes('broadcast') || n.includes('radio')) return 'Broadcast';
  if (n.includes('equipment') || n.includes('rental')) return 'Equipment';
  if (n.includes('crew')) return 'Crew';
  if (n.includes('cast')) return 'Cast';
  return rawName || 'Other';
}

// Safety net: guarantee every normalised item carries the unified display
// fields the cart card reads, filling from whichever type-specific fields exist.
function enrichDisplayFields(item: CartItem): CartItem {
  const channel =
    item.channel || item.talent_type || channelLabel(item.category_name);
  return {
    ...item,
    channel,
    category_name: item.category_name || channel,
    display_name:
      item.display_name ||
      item.talent_name ||
      item.newspaper_name ||
      item.radio_name ||
      item.billboard_name ||
      item.socialmedia_ad_name ||
      item.seo_service_name ||
      'Item',
    display_image: item.display_image ?? item.talent_image ?? null,
    package_name:
      item.package_name || item.billing_rate_display || item.format_display || '',
  };
}

// ─── Unified normalizer ───────────────────────────────────────────────────────
//
// Detects all five item types from the single cart GET endpoint:
//
//   seo         → item has "service" key (object with category/platform)
//   socialmedia → item has "ad_format_cart" key
//   billboard   → item has "billboard" key
//   broadcast   → item_type === "broadcast" OR has "ad_time_slot"
//   print       → everything else
//
// Raw envelope per item:
//   { cart: { id, item: { ... } }, sub_total, tax, total }

function normalizeAllCartItems(data: any): CartSummary {
  let rawItems: any[] = [];
  
  // 1. Handle Categorized Response
  if (data?.data?.categories && Array.isArray(data.data.categories)) {
    data.data.categories.forEach((cat: any) => {
      if (Array.isArray(cat.items)) {
        // Tag items with category for detection if needed
        const itemsWithCat = cat.items.map((item: any) => ({
          ...item,
          categoryName: cat.category?.name
        }));
        rawItems = [...rawItems, ...itemsWithCat];
      }
    });
  } 
  // 2. Handle Flat Response
  else if (data?.data?.items && Array.isArray(data.data.items)) {
    rawItems = data.data.items;
  } else if (Array.isArray(data?.items)) {
    rawItems = data.items;
  }

  const items: CartItem[] = rawItems
    .map((raw: any): CartItem | null => {
      // The backend structure can vary:
      // Case A: { id, item_details: { item: { ... } }, sub_total, total }
      // Case B: { cart: { id, item: { ... } }, sub_total, total }
      // Case C: { id, item: { ... } }
      
      const id = raw.id || raw.cart?.id;
      if (!id) return null;

      const itemDetails = raw.item_details || raw.cart || {};
      const itemData = itemDetails.item || raw.item || {};
      
      // Detection logic
      const categoryName = raw.categoryName || '';
      const isCastCrew = categoryName === 'Cast and Crew' || itemData.user_account || raw.item_type === 'cast_crew';
      const isSEO = (typeof itemData.service === 'object' && itemData.service !== null) || raw.item_type === 'seo';
      const isSocialMedia = !!itemData.ad_format_cart || raw.item_type === 'socialmedia';
      const isBillboard = !!itemData.billboard || raw.item_type === 'billboard';
      const isBroadcast = itemData.ad_time_slot || raw.item_type === 'broadcast';

      const subtotal = raw.sub_total ?? raw.subtotal ?? 0;
      const gst      = raw.tax_amount ?? resolveGst(raw.tax || raw.tax_percentage, subtotal);
      const total    = raw.total ?? subtotal + gst;

      // ── Cast & Crew ───────────────────────────────────────────────────
      if (isCastCrew) {
        const talent = itemData.user_account || {};
        const rate   = itemData.billing_rate || {};
        const name   = talent.user?.full_name || talent.screen_name || 'Talent';
        const image  = talent.image || talent.user?.image || null;
        const location = talent.city || talent.location || '';
        const channel  = talent.user_type_display || channelLabel(categoryName) || 'Cast';
        const packageName =
          packageNameFromBilling(rate.billing_type) || rate.billing_type_display || '';

        return {
          id,
          item_type: 'cast_crew',
          talent_id: talent.id || '',
          talent_name: name,
          talent_image: image,
          talent_location: location,
          talent_type: talent.user_type_display || talent.user_type || '',
          billing_rate_id: rate.id || '',
          billing_rate_type: rate.billing_type || rate.type || '',
          billing_rate_display: rate.billing_type_display || '',
          from_date: itemData.from_date || '',
          to_date: itemData.to_date || '',
          category_name: channelLabel(categoryName),
          channel,
          package_name: packageName,
          display_name: name,
          display_image: image,
          display_subtitle: location,
          tax_percentage: raw.tax_percentage ?? 0,
          subtotal,
          gst,
          total,
        };
      }

      // ── SEO / Public Presence ───────────────────────────────────────────
      if (isSEO) {
        const svc    = itemData.service || {};
        const media  = itemData.media   || {};
        const addons: Array<{ id: string; name: string; quantity: number }> =
          Array.isArray(itemData.addons) ? itemData.addons : [];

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

      // ── Social Media ────────────────────────────────────────────────────
      if (isSocialMedia) {
        const adFormat  = itemData.ad_format_cart || {};
        const media     = itemData.media          || {};
        const platforms = adFormat.platforms
          ? Object.values(adFormat.platforms).map(
              (p: any) => p.platform_name || p.platform_code || '',
            )
          : [];

        return {
          id,
          item_type:               'socialmedia',
          socialmedia_ad_id:       adFormat.id          || '',
          socialmedia_ad_name:     adFormat.name        || 'Social Media Package',
          socialmedia_agency_id:   media.id             || '',
          socialmedia_agency_name: media.name           || '',
          socialmedia_agency_image: media.image         ?? null,
          socialmedia_description: adFormat.description || '',
          socialmedia_platforms:   platforms,
          subtotal,
          gst,
          total,
        };
      }

      // ── Billboard ───────────────────────────────────────────────────────
      if (isBillboard) {
        const loc          = itemData.location_details;
        const priceDetails = itemData.price_details;

        return {
          id,
          item_type:            'billboard',
          billboard_id:         itemData.billboard      || '',
          billboard_name:       loc
            ? `${loc.area || ''}, ${loc.city?.name || ''}`
            : 'Billboard',
          billboard_location:   loc
            ? `${loc.address_1 || ''}, ${loc.area || ''}, ${loc.city?.name || ''}`
            : '',
          billboard_city:       loc?.city?.name         || '',
          billboard_status:     itemData.current_status || '',
          billboard_area_type:  loc?.area_type?.name    || '',
          billboard_grand_total: priceDetails?.grand_total || 0,
          billboard_price_details: priceDetails,
          subtotal,
          gst,
          total,
        };
      }

      // ── Broadcast ───────────────────────────────────────────────────────
      if (isBroadcast) {
        const ts = itemData.ad_time_slot || {};
        const mediaData = itemData.media || {};
        return {
          id,
          item_type:        'broadcast',
          radio_id:         mediaData.id || '',
          radio_name:       mediaData.name || '',
          radio_description: mediaData.description || '',
          time_slot_id:     ts.id || '',
          time_slot_display: ts.name || 'Morning',
          ad_time_slot:     ts.id || '',
          duration:          itemData.duration || 30,
          selected_days:     itemData.ad_day || [],
          ad_days:           itemData.ad_day || [],
          insertions:        itemData.insertions || 1,
          base_price:       ts.price || 0,
          subtotal,
          gst,
          total,
        };
      }

      // default → print
      const mediaData = itemData.media || {};
      const fmt = itemData.ad_format || {};
      const pos = itemData.ad_position || {};
      // Print items carry a list of booking_dates ({ id, date }); derive the
      // start/end so the card can show the booked window like every other item.
      const bookingDates: string[] = Array.isArray(itemData.booking_dates)
        ? itemData.booking_dates.map((d: any) => (d?.date || d)).filter(Boolean)
        : [];
      const dayOnly = (d?: string) => (d ? String(d).split('T')[0] : '');
      const printImage =
        itemData.image || fmt.ad_format_image?.[0]?.image || null;
      return {
        id,
        item_type:        'print',
        newspaper_id:     mediaData.id || '',
        newspaper_name:   mediaData.name || '',
        newspaper_description: mediaData.description || '',
        format_id:        fmt.id || '',
        format_display:    fmt.name || 'Half Page',
        ad_format:        fmt.id || '',
        position_id:      pos.id || '',
        position_display:  pos.name || 'Main',
        ad_position:      pos.id || '',
        selected_days:     itemData.ad_day || [],
        ad_days:           itemData.ad_day || [],
        booking_dates:     bookingDates,
        insertions:        itemData.insertions || 1,
        base_price:       fmt.price || 0,
        from_date:        dayOnly(bookingDates[0]),
        to_date:          dayOnly(bookingDates[bookingDates.length - 1]),
        category_name:    'Newspaper',
        channel:          'Newspaper',
        package_name:     fmt.name || '',
        display_name:     mediaData.name || 'Newspaper',
        display_image:    printImage,
        display_subtitle: [fmt.name, pos.name].filter(Boolean).join(' • '),
        tax_percentage:   raw.tax_percentage ?? 0,
        subtotal,
        gst,
        total,
      };
    })
    .filter((item): item is CartItem => item !== null)
    .map(enrichDisplayFields);

  const subtotal = data?.data?.sub_total   ?? data?.data?.grand_total ?? items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const gst      = data?.data?.total_tax   ?? items.reduce((s, i) => s + (i.gst     || 0), 0);
  const total    = data?.data?.grand_total ?? items.reduce((s, i) => s + (i.total   || 0), 0);

  // Backend returns `call_sheets` (array of CallsheetSchema) and `location` as
  // an object (LocationCartSchema). Normalise to the flat shape the cart UI reads.
  const cvRaw = data?.data?.cart_values;
  const cvCallSheet =
    cvRaw?.call_sheet ||
    (Array.isArray(cvRaw?.call_sheets) ? cvRaw.call_sheets[0] : undefined);
  const cart_values = cvRaw ? {
    location:
      cvRaw.location && typeof cvRaw.location === "object"
        ? cvRaw.location.name || cvRaw.location.id
        : cvRaw.location,
    from_date: cvRaw.from_date,
    to_date: cvRaw.to_date,
    latitude: cvRaw.latitude,
    longitude: cvRaw.longitude,
    call_sheet: cvCallSheet,
  } : undefined;

  return {
    items,
    total_items: items.length,
    subtotal:    Math.round(subtotal),
    gst:         Math.round(gst),
    total:       Math.round(total),
    cart_values
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CART API
// ═══════════════════════════════════════════════════════════════════════════════

export const cartAPI = {
  // ── GET all items ─────────────────────────────────────────────────────────
  async getAll(): Promise<CartSummary> {
    try {
      // Single fetch — the endpoint returns all item types
      const res: any = await apiClient.get('/api/cart/producer/cart/');
      return normalizeAllCartItems(res);
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      return { items: [], total_items: 0, subtotal: 0, gst: 0, total: 0 };
    }
  },

  async getById(id: string | number): Promise<CartItem | null> {
    try {
      const res: any = await apiClient.get(`/api/cart/producer/cart/${id}/`);
      return res?.data || res;
    } catch { return null; }
  },

  /**
   * Add billboard to cart — uses producer cart endpoint
   */
  async addBillboard(billboardId: string): Promise<{ cart_item_id: string }> {
    try {
      const res: any = await apiClient.post('/api/cart/producer/cart/', { 
        item_type: 'billboard', 
        bill_board: billboardId 
      });
      return { cart_item_id: res?.data?.cart_item_id || res?.cart_item_id || res?.data?.id };
    } catch (error: any) {
      const errorData = error.response?.data;
      throw new Error(errorData?.message || errorData?.detail || `Failed to add to cart: ${error.response?.status}`);
    }
  },

  /**
   * Add Cast/Crew to cart
   */
  async addCastCrew(payload: {
    user_account: string;
    billing_rate: string;
    from_date: string;
    to_date: string;
    item_type?: string;
  }): Promise<{ cart_item_id: string }> {
    try {
      const res: any = await apiClient.post('/api/cart/producer/cart/', {
        item_type: payload.item_type || 'cast_crew',
        user_account: payload.user_account,
        billing_rate: payload.billing_rate,
        from_date: payload.from_date,
        to_date: payload.to_date
      });
      return { cart_item_id: res?.data?.cart_item_id || res?.cart_item_id || res?.data?.id };
    } catch (error: any) {
      const errorData = error.response?.data;
      throw new Error(errorData?.message || errorData?.detail || `Failed to add Cast/Crew to cart: ${error.response?.status}`);
    }
  },

  /**
   * Bulk add billboards to cart
   */
  async bulkAddBillboards(billboardIds: string[]): Promise<{ message: string; cart_item_ids: string[] }> {
    try {
      return await apiClient.post('/api/cart/producer/cart/bulk-add-billboard/', {
        item_type: 'billboard',
        billboards: billboardIds.map((id) => ({ bill_board: id })),
      });
    } catch (error: any) {
      const errorData = error.response?.data;
      throw new Error(errorData?.message || `Bulk add failed: ${error.response?.status}`);
    }
  },

  // ── Create Print / Broadcast (2-step flow) ────────────────────────────────
  async create(item: CartItemCreate): Promise<CartItem | null> {
    try {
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

      // Step 1: Create
      let createData: any;
      try {
        createData = await apiClient.post('/api/cart/producer/cart/', { 
          item_type: itemType, 
          media: mediaId 
        });
      } catch (error: any) {
        const errorData = error.response?.data || {};
        if (errorData.media && Array.isArray(errorData.media)) {
          throw new Error(`Media validation failed: ${errorData.media[0]}`);
        }
        throw new Error(errorData.message || `Failed to create cart item: ${error.response?.status}`);
      }

      const cartItemId = createData?.data?.cart_item_id || createData?.data?.id || createData?.cart_item_id;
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
      if (item.booking_dates?.length) updatePayload.booking_dates = item.booking_dates;
      if (item.ad_issue_price?.length) updatePayload.ad_issue_price = item.ad_issue_price;
      if (item.insertions && item.insertions > 0) updatePayload.insertions = item.insertions;

      if (Object.keys(updatePayload).length > 0) {
        await apiClient.patch(`/api/cart/producer/cart/${cartItemId}/`, updatePayload);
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
        booking_dates:    item.booking_dates,
        ad_issue_price:   item.ad_issue_price,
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
      const payload: any = {};
      if (updates.ad_format    !== undefined) payload.ad_format    = String(updates.ad_format).trim();
      if (updates.ad_position  !== undefined) payload.ad_position  = String(updates.ad_position).trim();
      if (updates.ad_time_slot !== undefined) payload.ad_time_slot = String(updates.ad_time_slot).trim();
      if (updates.duration     !== undefined) payload.duration     = updates.duration;
      if (updates.ad_days      !== undefined) payload.ad_days      = updates.ad_days;
      if (updates.booking_dates !== undefined) payload.booking_dates = updates.booking_dates;
      if (updates.ad_issue_price !== undefined) payload.ad_issue_price = updates.ad_issue_price;
      if (updates.insertions   !== undefined) payload.insertions   = updates.insertions;

      const res: any = await apiClient.patch(`/api/cart/producer/cart/${id}/`, payload);
      return res?.data || res;
    } catch { return null; }
  },

  // ── Delete — handles all item types ───────────────────────────────────────
  async delete(id: string | number): Promise<boolean> {
    if (!id) return false;
    try {
      await apiClient.delete(`/api/cart/producer/cart/${id}/`);
      return true;
    } catch (error: any) {
        // If 404, it's already gone
        if (error.response?.status === 404) return true;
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

  /**
   * Update the cart-level values (location / dates / call sheets).
   *
   * Backend: PATCH /api/cart/cart-update/ -> ProducerCartUpdateSerializer.
   * The serializer expects `call_sheet` as a LIST OF CallSheet PKs (many=True),
   * `custom_call_sheet` as a list of {name, from_time, to_time}, `location` as a
   * Location PK, and `new_location` as an object. (The old
   * `/producer/cart/update-cart-values/` path does not exist - DRF routed it to
   * the cart-item detail view and 500'd on the invalid UUID.)
   */
  async updateCartValues(values: {
    location?: string;
    new_location?: Record<string, any>;
    from_date?: string;
    to_date?: string;
    call_sheet?: string[];
    custom_call_sheet?: Array<{ name: string; from_time: string; to_time: string }>;
  }): Promise<boolean> {
    try {
      await apiClient.patch('/api/cart/cart-update/', values);
      return true;
    } catch (error) {
      console.error('❌ Error updating cart values:', error);
      return false;
    }
  },

  /**
   * Apply the cart-level location + call sheets onto every cast/crew and rental
   * line item. Backend: POST /api/cart/apply-changes/ -> ProducerCartApplyService.
   */
  async applyCartChanges(): Promise<boolean> {
    try {
      await apiClient.post('/api/cart/apply-changes/', {});
      return true;
    } catch (error) {
      console.error('❌ Error applying cart changes:', error);
      return false;
    }
  }
};
