// lib/api/cart.ts - COMPLETE FIXED VERSION

import { API_ENDPOINTS, getAuthToken } from './config';

export interface CartItem {
  id: string | number;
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
  item_type?: 'print' | 'broadcast';
  // Radio-specific fields
  radio_id?: string | number;
  radio_name?: string;
  radio_description?: string;
  time_slot_id?: string | number;
  time_slot_display?: string;
  ad_time_slot?: string | number;
  duration?: number;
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
  item_type?: 'print' | 'broadcast';
  // Radio-specific fields
  radio_id?: string | number;
  radio_name?: string;
  radio_description?: string;
  time_slot_id?: string | number;
  time_slot_display?: string;
  duration?: number;
  [key: string]: any;
}

export interface CartItemUpdate {
  ad_format?: string | number;
  ad_position?: string | number;
  ad_days?: string[];
  insertions?: number;
  quantity?: number;
  // Radio-specific fields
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
  Mon: 1.0,
  Tue: 1.0,
  Wed: 1.05,
  Thu: 1.10,
  Fri: 1.15,
  Sat: 1.25,
  Sun: 1.40,
};

export function calculateCartItemPrice(
  basePrice: number,
  formatDisplay: string,
  positionDisplay: string,
  days: string[],
  insertions: number = 1
): { calculated_price: number; subtotal: number; gst: number; total: number } {
  let formatMultiplier = 1;
  const formatLower = formatDisplay.toLowerCase();
  if (formatLower.includes('full page') || formatLower.includes('full')) {
    formatMultiplier = 2;
  } else if (formatLower.includes('quarter')) {
    formatMultiplier = 0.5;
  } else if (formatLower.includes('half')) {
    formatMultiplier = 1;
  }

  let positionMultiplier = 1;
  const positionLower = positionDisplay.toLowerCase();
  if (positionLower.includes('front') || positionLower.includes('font')) {
    positionMultiplier = 1.5;
  } else if (positionLower.includes('back')) {
    positionMultiplier = 1.3;
  }

  let pricePerInsertion = 0;
  days.forEach((day) => {
    const dayMultiplier = DAY_MULTIPLIERS[day] || 1;
    pricePerInsertion += basePrice * formatMultiplier * positionMultiplier * dayMultiplier;
  });

  const calculated_price = Math.round(pricePerInsertion);
  const subtotal = Math.round(calculated_price * insertions);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return { calculated_price, subtotal, gst, total };
}

export function calculateRadioCartItemPrice(
  basePrice: number,
  duration: number,
  days: string[],
  insertions: number = 1
): { calculated_price: number; subtotal: number; gst: number; total: number } {
  const durationMultiplier = duration / 30;

  let pricePerInsertion = 0;
  days.forEach((day) => {
    const dayMultiplier = DAY_MULTIPLIERS[day] || 1;
    pricePerInsertion += basePrice * durationMultiplier * dayMultiplier;
  });

  const calculated_price = Math.round(pricePerInsertion);
  const subtotal = Math.round(calculated_price * insertions);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return { calculated_price, subtotal, gst, total };
}

// Helper function to verify media exists
async function verifyMediaExists(mediaId: string, itemType: 'print' | 'broadcast'): Promise<boolean> {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      console.log('⏭️ No token for media verification');
      return false;
    }
    
    let endpoint: string;
    
    if (itemType === 'broadcast') {
      endpoint = API_ENDPOINTS.radio.details(mediaId);
    } else {
      endpoint = API_ENDPOINTS.newsAgency.getDetails(mediaId);
    }
    
    console.log(`🔍 Verifying ${itemType} media exists:`, endpoint);
    
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      console.log(`✅ ${itemType} media verified:`, mediaId);
      return true;
    }
    
    console.error(`❌ ${itemType} media not found:`, mediaId, response.status);
    return false;
  } catch (error) {
    console.error(`❌ Error verifying ${itemType} media:`, error);
    return false;
  }
}

export const cartAPI = {
  async getAll(): Promise<CartSummary> {
    try {
      const token = await getAuthToken();
      
      // ✅ If no token, return empty cart silently (don't log error)
      if (!token) {
        console.log('⏭️ No auth token - returning empty cart');
        return {
          items: [],
          total_items: 0,
          subtotal: 0,
          gst: 0,
          total: 0,
        };
      }

      const response = await fetch(API_ENDPOINTS.cart.getAll, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // ✅ Handle 401 silently - user is not authenticated
        if (response.status === 401) {
          console.log('⏭️ 401 Unauthorized - user not authenticated, returning empty cart');
          return {
            items: [],
            total_items: 0,
            subtotal: 0,
            gst: 0,
            total: 0,
          };
        }
        
        // Log other errors
        console.error('❌ Cart API getAll failed with status:', response.status);
        return {
          items: [],
          total_items: 0,
          subtotal: 0,
          gst: 0,
          total: 0,
        };
      }

      const data = await response.json();
      console.log('📦 Full Cart API response:', JSON.stringify(data, null, 2));

      let rawItems: any[] = [];
      if (data?.data?.items && Array.isArray(data.data.items)) {
        rawItems = data.data.items;
      } else if (Array.isArray(data?.items)) {
        rawItems = data.items;
      }

      console.log('📦 Extracted raw items:', rawItems.length, 'items');

      const normalizedItems: CartItem[] = rawItems.map((raw: any): CartItem => {
        console.log('🔍 Processing raw cart item:', raw);

        const id = raw.cart?.id ?? raw.id ?? null;
        const item_type = raw.cart?.item_type ?? 'print';
        
        console.log('🆔 Extracted cart item ID:', id);
        console.log('📻 Item type:', item_type);

        const mediaData = raw.cart?.item?.media ?? {};
        const media_id = mediaData.id ?? raw.media;
        const media_name = mediaData.name ?? '';
        const media_description = mediaData.description ?? '';

        const selected_days: string[] = raw.cart?.item?.ad_day ?? [];
        const insertions: number = raw.cart?.item?.insertions ?? 1;
        const itemSubtotal: number = raw.sub_total ?? 0;
        const itemGst: number = raw.tax ?? 0;
        const itemTotal: number = raw.total ?? itemSubtotal + itemGst;

        let item: CartItem;

        if (item_type === 'broadcast') {
          const timeSlotData = raw.cart?.item?.ad_time_slot ?? {};
          const time_slot_id = timeSlotData.id;
          const time_slot_display = timeSlotData.name ?? timeSlotData.time_slot ?? 'Morning';
          const duration = raw.cart?.item?.duration ?? 30;
          const base_price: number = timeSlotData.price ?? 0;

          item = {
            id,
            item_type: 'broadcast',
            radio_id: media_id,
            media: media_id,
            radio_name: media_name,
            radio_description: media_description,
            time_slot_id,
            time_slot_display,
            ad_time_slot: time_slot_id,
            duration,
            selected_days,
            ad_days: selected_days,
            insertions,
            base_price,
            subtotal: itemSubtotal,
            gst: itemGst,
            total: itemTotal,
            created_at: raw.created_at,
            updated_at: raw.updated_at,
          };
        } else {
          const formatData = raw.cart?.item?.ad_format ?? {};
          const format_id = formatData.id;
          const format_display = 
            formatData.name ?? 
            formatData.category?.name ?? 
            'Half Page';

          const positionData = raw.cart?.item?.ad_position ?? {};
          const position_id = positionData.id;
          const position_display = positionData.name ?? 'Main';
          const base_price: number = formatData.price ?? 0;

          item = {
            id,
            item_type: 'print',
            newspaper_id: media_id,
            media: media_id,
            newspaper_name: media_name,
            newspaper_description: media_description,
            format_id,
            format_display,
            ad_format: format_id,
            position_id,
            position_display,
            ad_position: position_id,
            selected_days,
            ad_days: selected_days,
            insertions,
            base_price,
            subtotal: itemSubtotal,
            gst: itemGst,
            total: itemTotal,
            created_at: raw.created_at,
            updated_at: raw.updated_at,
          };
        }

        console.log('✅ Normalized cart item:', item);
        return item;
      });

      const items = normalizedItems.filter((item) => {
        const hasId = item.id !== null && item.id !== undefined;
        if (!hasId) {
          console.warn('🗑️ Dropping invalid cart item (no id):', item);
        }
        return hasId;
      });

      const subtotal = data?.data?.sub_total ?? items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
      const gst = data?.data?.total_tax ?? items.reduce((sum, item) => sum + (item.gst || 0), 0);
      const total = data?.data?.grand_total ?? items.reduce((sum, item) => sum + (item.total || 0), 0);

      console.log('📦 Final normalized cart items:', items.length, 'items');
      console.log('💰 Cart totals:', { subtotal, gst, total });

      return {
        items,
        total_items: items.length,
        subtotal: Math.round(subtotal),
        gst: Math.round(gst),
        total: Math.round(total),
      };
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      return {
        items: [],
        total_items: 0,
        subtotal: 0,
        gst: 0,
        total: 0,
      };
    }
  },

  async getById(id: string | number): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      
      if (!token) {
        console.log('⏭️ No token for getById');
        return null;
      }

      const response = await fetch(API_ENDPOINTS.cart.getById(id), {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data?.data || data;
      }

      return null;
    } catch (error) {
      console.error('❌ Error fetching cart item:', error);
      return null;
    }
  },

  async create(item: CartItemCreate): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      
      if (!token) {
        throw new Error('Not authenticated. Please log in first.');
      }
      
      // Determine item type
      const itemType = item.item_type || (item.radio_id ? 'broadcast' : 'print');
      const mediaId = String(itemType === 'broadcast' ? item.radio_id : item.newspaper_id).trim();
      
      console.log('📤 Creating cart with media ID:', mediaId, 'type:', itemType);
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(mediaId)) {
        console.error('❌ Invalid UUID format for media ID:', mediaId);
        throw new Error(`${itemType === 'broadcast' ? 'Radio' : 'Newspaper'} ID must be a valid UUID. Please ensure you are using actual IDs from the API, not mock IDs.`);
      }
      
      // CRITICAL: Verify media exists before attempting to create cart item
      console.log('🔍 Verifying media exists before creating cart item...');
      const mediaExists = await verifyMediaExists(mediaId, itemType);
      
      if (!mediaExists) {
        const mediaTypeName = itemType === 'broadcast' ? 'radio station' : 'newspaper';
        throw new Error(
          `The ${mediaTypeName} "${item.radio_name || item.newspaper_name || 'Unknown'}" (ID: ${mediaId}) does not exist in the database. ` +
          `Please ensure you're selecting a valid ${mediaTypeName} from the API listings. ` +
          `This may be a mock/test ID that hasn't been created yet.`
        );
      }
      
      // Step 1: Create cart item
      const createPayload = {
        item_type: itemType,
        media: mediaId,
      };

      console.log('📤 Step 1: Creating cart item with payload:', JSON.stringify(createPayload, null, 2));

      const createResponse = await fetch(API_ENDPOINTS.cart.create, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(createPayload),
      });

      const createResponseText = await createResponse.text();
      console.log('📥 Raw create response:', createResponseText);

      if (!createResponse.ok) {
        let errorData;
        try {
          errorData = JSON.parse(createResponseText);
        } catch {
          errorData = { message: createResponseText };
        }
        console.error('❌ Failed to create cart item:', createResponse.status, errorData);
        
        // Parse error details
        if (errorData.media && Array.isArray(errorData.media)) {
          const errorMsg = errorData.media[0];
          throw new Error(
            `Media validation failed: ${typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg)}. ` +
            `The ${itemType === 'broadcast' ? 'radio station' : 'newspaper'} ID "${mediaId}" was not found in the database.`
          );
        }
        
        throw new Error(errorData.message || `Failed to create cart item: ${createResponse.status}`);
      }

      const createData = JSON.parse(createResponseText);
      console.log('✅ Cart item created successfully:', createData);

      // Extract cart item ID from response
      const cartItemId = 
        createData?.data?.cart_item_id ||
        createData?.data?.['cart item id'] ||
        createData?.data?.id ||
        createData?.cart_item_id ||
        createData?.['cart item id'] ||
        createData?.id;
      
      if (!cartItemId) {
        console.error('❌ No cart item ID found in response:', createData);
        console.error('Response structure:', JSON.stringify(createData, null, 2));
        throw new Error('No cart item ID returned from server');
      }

      console.log('✅ Cart item ID extracted:', cartItemId);

      // Step 2: Update cart item with specific fields
      const updatePayload: any = {};

      if (itemType === 'broadcast') {
        if (item.time_slot_id) {
          updatePayload.ad_time_slot = String(item.time_slot_id).trim();
        }
        if (item.duration) {
          updatePayload.duration = item.duration;
        }
      } else {
        if (item.format_id) {
          updatePayload.ad_format = String(item.format_id).trim();
        }
        if (item.position_id) {
          updatePayload.ad_position = String(item.position_id).trim();
        }
      }

      if (item.selected_days && item.selected_days.length > 0) {
        updatePayload.ad_days = item.selected_days;
      }

      if (item.insertions && item.insertions > 0) {
        updatePayload.insertions = item.insertions;
      }

      console.log('📤 Step 2: Updating cart item:', cartItemId, 'with payload:', JSON.stringify(updatePayload, null, 2));

      const updateResponse = await fetch(API_ENDPOINTS.cart.update(cartItemId), {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload),
      });

      let updateData = null;
      if (updateResponse.ok) {
        updateData = await updateResponse.json();
        console.log('✅ Cart item updated successfully:', updateData);
      } else {
        const updateResponseText = await updateResponse.text();
        console.error('❌ Failed to update cart item:', updateResponse.status, updateResponseText);
      }

      // Calculate pricing
      let pricing;
      if (itemType === 'broadcast') {
        pricing = calculateRadioCartItemPrice(
          item.base_price,
          item.duration || 30,
          item.selected_days || [],
          item.insertions || 1
        );
      } else {
        pricing = calculateCartItemPrice(
          item.base_price,
          item.format_display || 'half page',
          item.position_display || 'main',
          item.selected_days || [],
          item.insertions || 1
        );
      }

      console.log('💰 Calculated pricing:', pricing);

      // Return complete cart item
      const completeItem: CartItem = {
        id: cartItemId,
        item_type: itemType,
        media: mediaId,
        selected_days: item.selected_days,
        ad_days: item.selected_days,
        insertions: item.insertions || 1,
        base_price: item.base_price,
        calculated_price: pricing.calculated_price,
        subtotal: pricing.subtotal,
        gst: pricing.gst,
        total: pricing.total,
        created_at: new Date().toISOString(),
      };

      if (itemType === 'broadcast') {
        Object.assign(completeItem, {
          radio_id: item.radio_id,
          radio_name: item.radio_name,
          radio_description: item.radio_description,
          time_slot_id: item.time_slot_id,
          time_slot_display: item.time_slot_display,
          ad_time_slot: item.time_slot_id,
          duration: item.duration,
        });
      } else {
        Object.assign(completeItem, {
          newspaper_id: item.newspaper_id,
          newspaper_name: item.newspaper_name,
          newspaper_description: item.newspaper_description,
          format_id: item.format_id,
          format_display: item.format_display,
          ad_format: item.format_id,
          position_id: item.position_id,
          position_display: item.position_display,
          ad_position: item.position_id,
        });
      }

      console.log('✅ Complete cart item:', completeItem);

      return completeItem;
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      throw error;
    }
  },

  async update(
    id: string | number,
    updates: CartItemUpdate
  ): Promise<CartItem | null> {
    try {
      const token = await getAuthToken();
      
      if (!token) {
        throw new Error('Not authenticated. Please log in first.');
      }

      const payload: any = {};

      if (updates.ad_format !== undefined) {
        payload.ad_format = String(updates.ad_format).trim();
      }
      if (updates.ad_position !== undefined) {
        payload.ad_position = String(updates.ad_position).trim();
      }
      
      if (updates.ad_time_slot !== undefined) {
        payload.ad_time_slot = String(updates.ad_time_slot).trim();
      }
      if (updates.duration !== undefined) {
        payload.duration = updates.duration;
      }
      
      if (updates.ad_days !== undefined) {
        payload.ad_days = updates.ad_days;
      }
      if (updates.insertions !== undefined) {
        payload.insertions = updates.insertions;
      }

      console.log('📤 Updating cart item:', id, 'with payload:', JSON.stringify(payload, null, 2));

      const response = await fetch(API_ENDPOINTS.cart.update(id), {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Updated cart item:', data);
        return data?.data || data;
      }

      const errorData = await response.json().catch(() => null);
      console.error('❌ Failed to update cart item:', response.status, errorData);
      return null;
    } catch (error) {
      console.error('❌ Error updating cart item:', error);
      return null;
    }
  },

  async delete(id: string | number): Promise<boolean> {
    if (!id) {
      console.error('❌ Cannot delete: ID is undefined or null');
      return false;
    }

    try {
      const token = await getAuthToken();
      
      if (!token) {
        throw new Error('Not authenticated. Please log in first.');
      }

      console.log('📤 Deleting cart item:', id);

      const response = await fetch(API_ENDPOINTS.cart.delete(id), {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok || response.status === 404) {
        if (response.status === 404) {
          console.warn('⚠️ Cart item not found on server, treating as deleted:', id);
        } else {
          console.log('✅ Deleted cart item:', id);
        }
        return true;
      }

      const errorData = await response.json().catch(() => null);
      console.error('❌ Failed to delete cart item:', response.status, errorData);
      return false;
    } catch (error) {
      console.error('❌ Error deleting cart item:', error);
      return false;
    }
  },

  async clear(): Promise<boolean> {
    try {
      const cart = await this.getAll();
      
      if (cart.items.length === 0) {
        console.log('Cart is already empty');
        return true;
      }

      console.log(`🗑️ Clearing ${cart.items.length} items from cart`);
      
      const deletePromises = cart.items.map((item) => {
        console.log('Deleting item:', item.id);
        return this.delete(item.id);
      });
      
      const results = await Promise.all(deletePromises);
      const allDeleted = results.every((result) => result === true);
      
      if (allDeleted) {
        console.log('✅ All items cleared successfully');
      } else {
        console.warn('⚠️ Some items failed to delete');
      }
      
      return allDeleted;
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      return false;
    }
  },
};