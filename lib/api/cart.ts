import { API_ENDPOINTS } from './config';

const hardcodedToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMzQ3MzUyLCJpYXQiOjE3NjQ1NzEzNTIsImp0aSI6IjQ2YmFiYzlkZWQ3MTRhMzRhMTIyMzk2NzM4OWU3MGY1IiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.8d_w1uaITczjdwwHkrdYZQyAT-uSQWfABltXC_8aW8s";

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
  [key: string]: any;
}

export interface CartItemCreate {
  newspaper_id: string | number;
  newspaper_name?: string;
  newspaper_description?: string;
  format_id: string | number;
  format_display?: string;
  position_id: string | number;
  position_display?: string;
  selected_days: string[];
  insertions?: number;
  base_price: number;
  [key: string]: any;
}

export interface CartItemUpdate {
  ad_format?: string | number;
  ad_position?: string | number;
  ad_days?: string[];
  insertions?: number;
  quantity?: number;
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
  // Format multiplier based on display name
  let formatMultiplier = 1;
  const formatLower = formatDisplay.toLowerCase();
  if (formatLower.includes('full page') || formatLower.includes('full')) {
    formatMultiplier = 2;
  } else if (formatLower.includes('quarter')) {
    formatMultiplier = 0.5;
  } else if (formatLower.includes('half')) {
    formatMultiplier = 1;
  }

  // Position multiplier based on display name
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

export const cartAPI = {
  async getAll(): Promise<CartSummary> {
    try {
      const response = await fetch(API_ENDPOINTS.cart.getAll, {
        headers: {
          Authorization: `Bearer ${hardcodedToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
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
      console.log('📦 Cart response:', data);

      let rawItems: any[] = [];

      // Extract array from different shapes
      if (Array.isArray(data)) {
        rawItems = data;
      } else if (Array.isArray(data?.data)) {
        rawItems = data.data;
      } else if (Array.isArray(data?.results)) {
        rawItems = data.results;
      } else if (data?.data?.results && Array.isArray(data.data.results)) {
        rawItems = data.data.results;
      } else if (data?.data && typeof data.data === 'object') {
        const possibleArrays = Object.values(data.data).filter((val) =>
          Array.isArray(val)
        );
        if (possibleArrays.length > 0) {
          rawItems = possibleArrays[0] as any[];
        }
      }

      console.log('📦 Raw items from API:', rawItems);

      if (!Array.isArray(rawItems)) {
        console.warn('⚠️ Parsed items is not an array:', rawItems);
        rawItems = [];
      }

      let subtotal = 0;
      let gst = 0;
      let total = 0;

      const normalizedItems: CartItem[] = rawItems.map((raw: any): CartItem => {
        // ✅ REAL cart item ID ONLY – DO NOT use media as ID
        const id =
          raw.id ??
          raw.cart_item_id ??
          raw['cart item id'] ??
          raw.cartItemId ??
          null;

        const newspaper_id =
          raw.newspaper_id ?? raw.media_id ?? raw.media ?? raw.paper_id;

        const newspaper_name =
          raw.newspaper_name ??
          raw.media_name ??
          raw.media_title ??
          raw.media?.name ??
          raw.newspaper?.name ??
          '';

        const newspaper_description =
          raw.newspaper_description ??
          raw.media_description ??
          raw.description ??
          raw.media?.description ??
          raw.newspaper?.description ??
          '';

        const format_display =
          raw.format_display ??
          raw.format ??
          raw.ad_format_display ??
          raw.ad_format_name ??
          'Half Page';

        const position_display =
          raw.position_display ??
          raw.position ??
          raw.ad_position_display ??
          raw.ad_position_name ??
          'Main';

        const selected_days: string[] =
          raw.selected_days ??
          raw.ad_days ??
          raw.days ??
          [];

        const insertions: number = raw.insertions ?? raw.quantity ?? 1;

        // 🧮 Try very hard to get a non-zero base_price
        const base_price: number =
          raw.base_price ??
          raw.price ??
          raw.basePrice ??
          raw.rate ??
          raw.price_breakup?.base_price ??
          raw.price_breakup?.basic ??
          raw.starting_price ??
          raw.media?.starting_price ??
          0;

        let itemSubtotal: number =
          raw.subtotal ??
          raw.net_amount ??
          raw.amount ??
          raw.price_breakup?.subtotal ??
          0;

        let itemGst: number =
          raw.gst ??
          raw.tax ??
          raw.price_breakup?.gst ??
          raw.price_breakup?.tax ??
          0;

        let itemTotal: number =
          raw.total ??
          raw.total_amount ??
          raw.price_with_tax ??
          raw.price_breakup?.total ??
          itemSubtotal + itemGst;

        // If backend didn't provide price, calculate it on FE if we have base_price
        if ((!itemSubtotal || itemSubtotal === 0) && base_price > 0) {
          const pricing = calculateCartItemPrice(
            base_price,
            format_display,
            position_display,
            selected_days,
            insertions
          );
          itemSubtotal = pricing.subtotal;
          itemGst = pricing.gst;
          itemTotal = pricing.total;
        }

        const item: CartItem = {
          ...raw,
          id,
          newspaper_id,
          media: raw.media ?? newspaper_id,
          newspaper_name,
          newspaper_description,
          format_id:
            raw.format_id ??
            raw.ad_format ??
            raw.format,
          format_display,
          ad_format:
            raw.ad_format ??
            raw.format_id ??
            raw.format,
          position_id:
            raw.position_id ??
            raw.ad_position ??
            raw.position,
          position_display,
          ad_position:
            raw.ad_position ??
            raw.position_id ??
            raw.position,
          selected_days,
          ad_days: raw.ad_days ?? selected_days,
          insertions,
          base_price,
          subtotal: itemSubtotal,
          gst: itemGst,
          total: itemTotal,
        };

        return item;
      });

      // 🚮 Drop invalid “ghost” items: must have a real id
      const items = normalizedItems.filter((item) => {
        const hasId = item.id !== null && item.id !== undefined;
        if (!hasId) {
          console.warn('🗑️ Dropping invalid cart item (no id):', item);
          return false;
        }
        return true;
      });

      // Recompute cart totals
      subtotal = 0;
      gst = 0;
      total = 0;
      items.forEach((item) => {
        subtotal += item.subtotal || 0;
        gst += item.gst || 0;
        total += item.total || 0;
      });

      console.log('📦 Normalized cart items:', items);

      return {
        items,
        total_items: items.length,
        subtotal,
        gst,
        total,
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
      const response = await fetch(API_ENDPOINTS.cart.getById(id), {
        headers: {
          Authorization: `Bearer ${hardcodedToken}`,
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
      // Step 1: Create cart item with item_type and media
      const mediaId = String(item.newspaper_id).trim();
      
      const createPayload = {
        item_type: 'print',
        media: mediaId,
      };

      console.log('📤 Step 1: Creating cart item with payload:', JSON.stringify(createPayload, null, 2));

      const createResponse = await fetch(API_ENDPOINTS.cart.create, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${hardcodedToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(createPayload),
      });

      const createResponseText = await createResponse.text();
      console.log('📥 Raw response:', createResponseText);

      if (!createResponse.ok) {
        let errorData;
        try {
          errorData = JSON.parse(createResponseText);
        } catch {
          errorData = { message: createResponseText };
        }
        console.error('❌ Failed to create cart item:', createResponse.status, errorData);
        return null;
      }

      const createData = JSON.parse(createResponseText);
      console.log('✅ Cart item created successfully:', createData);

      // Extract cart item ID - handle both formats
      const cartItemId = createData?.data?.cart_item_id ||      
                        createData?.data?.['cart item id'] ||   
                        createData?.data?.id || 
                        createData?.cart_item_id ||
                        createData?.['cart item id'] ||
                        createData?.id;
      
      if (!cartItemId) {
        console.error('❌ No cart item ID found in response:', createData);
        console.error('Response structure:', JSON.stringify(createData, null, 2));
        return null;
      }

      console.log('✅ Cart item ID extracted:', cartItemId);

      // Step 2: Update cart item with details using PATCH
      const updatePayload: any = {
        ad_format: String(item.format_id).trim(),
        ad_position: String(item.position_id).trim(),
      };

      // Add days if provided
      if (item.selected_days && item.selected_days.length > 0) {
        updatePayload.ad_days = item.selected_days;
      }

      // Add insertions if provided
      if (item.insertions && item.insertions > 0) {
        updatePayload.insertions = item.insertions;
      }

      console.log('📤 Step 2: Updating cart item:', cartItemId, 'with payload:', JSON.stringify(updatePayload, null, 2));

      const updateResponse = await fetch(API_ENDPOINTS.cart.update(cartItemId), {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${hardcodedToken}`,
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
      const pricing = calculateCartItemPrice(
        item.base_price,
        item.format_display || 'half page',
        item.position_display || 'main',
        item.selected_days || [],
        item.insertions || 1
      );

      console.log('💰 Calculated pricing:', pricing);

      // Return complete cart item with all details
      const completeItem: CartItem = {
        id: cartItemId,
        newspaper_id: item.newspaper_id,
        media: item.newspaper_id,
        newspaper_name: item.newspaper_name,
        newspaper_description: item.newspaper_description,
        format_id: item.format_id,
        format_display: item.format_display,
        ad_format: item.format_id,
        position_id: item.position_id,
        position_display: item.position_display,
        ad_position: item.position_id,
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

      console.log('✅ Complete cart item:', completeItem);

      return completeItem;
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      return null;
    }
  },

  async update(
    id: string | number,
    updates: CartItemUpdate
  ): Promise<CartItem | null> {
    try {
      const payload: any = {};

      // Map updates to API format
      if (updates.ad_format !== undefined) {
        payload.ad_format = String(updates.ad_format).trim();
      }
      if (updates.ad_position !== undefined) {
        payload.ad_position = String(updates.ad_position).trim();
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
          Authorization: `Bearer ${hardcodedToken}`,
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
      console.log('📤 Deleting cart item:', id);

      const response = await fetch(API_ENDPOINTS.cart.delete(id), {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${hardcodedToken}`,
          'Content-Type': 'application/json',
        },
      });

      // ✅ Treat 2xx and 404 as "success"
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
