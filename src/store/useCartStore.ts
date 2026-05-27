import { create } from 'zustand';
import { cartAPI, CartItemCreate, CartSummary, CartItemUpdate } from '@/lib/api/cart';
import toast from 'react-hot-toast';

interface CartState {
  cart: CartSummary;
  cartCount: number;
  isLoading: boolean;

  // Actions
  refreshCart: () => Promise<void>;
  addToCart: (item: CartItemCreate) => Promise<void>;
  addBillboardToCart: (billboardId: string, billboardName?: string) => Promise<void>;
  bulkAddBillboardsToCart: (billboardIds: string[]) => Promise<void>;
  removeFromCart: (id: string | number) => Promise<void>;
  updateQuantity: (id: string | number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  isInCart: (id: string | number, type: 'print' | 'broadcast' | 'billboard' | 'cast_crew') => boolean;
  isBillboardInCart: (billboardId: string) => boolean;
  addCastCrewToCart: (payload: { user_account: string; billing_rate: string; from_date: string; to_date: string; talent_name?: string }) => Promise<void>;
}

const EMPTY_CART: CartSummary = {
  items: [],
  total_items: 0,
  subtotal: 0,
  gst: 0,
  total: 0,
};

export const useCartStore = create<CartState>()((set: any, get: any) => ({
  cart: EMPTY_CART,
  cartCount: 0,
  isLoading: false,

  refreshCart: async () => {
    set({ isLoading: true });
    try {
      const cartData = await cartAPI.getAll();
      set({ cart: cartData, cartCount: cartData.total_items });

    } catch (error) {
      console.error('Error refreshing cart:', error);
      set({ cart: EMPTY_CART });
    } finally {
      set({ isLoading: false });
    }
  },

  isInCart: (id: string | number, type: 'print' | 'broadcast' | 'billboard') => {
    const { items } = get().cart;
    if (type === 'billboard') {
      return items.some((i) => i.item_type === 'billboard' && i.billboard_id === String(id));
    }
    if (type === 'broadcast') {
      return items.some((i) => i.item_type === 'broadcast' && i.radio_id === id);
    }
    if (type === 'print') {
      return items.some((i) => i.item_type === 'print' && i.newspaper_id === id);
    }
    if (type === 'cast_crew') {
      return items.some((i) => i.item_type === 'cast_crew' && i.talent_id === String(id));
    }
    return false;
  },

  isBillboardInCart: (billboardId: string) => {
    return get().isInCart(billboardId, 'billboard');
  },

  addBillboardToCart: async (billboardId: string, billboardName?: string) => {
    if (get().isBillboardInCart(billboardId)) {
      toast.error('This billboard is already in your cart');
      return;
    }
    set({ isLoading: true });
    try {
      const result = await cartAPI.addBillboard(billboardId);
      if (result.cart_item_id) {
        await get().refreshCart();
        toast.success(`${billboardName || 'Billboard'} added to cart`);
      }
    } catch (error) {
      const err = error as { message?: string };
      toast.error(err.message || 'Failed to add billboard to cart');
    } finally {
      set({ isLoading: false });
    }
  },

  bulkAddBillboardsToCart: async (billboardIds: string[]) => {
    const newIds = billboardIds.filter((id) => !get().isBillboardInCart(id));
    if (newIds.length === 0) {
      toast.error('All selected billboards are already in your cart');
      return;
    }
    set({ isLoading: true });
    try {
      const result = await cartAPI.bulkAddBillboards(newIds);
      await get().refreshCart();
      toast.success(result.message || `${newIds.length} billboard(s) added to cart`);
    } catch (error) {
      const err = error as { message?: string };
      toast.error(err.message || 'Failed to add billboards to cart');
    } finally {
      set({ isLoading: false });
    }
  },

  addToCart: async (item: CartItemCreate) => {
    set({ isLoading: true });
    try {
      const result = await cartAPI.create(item);
      if (result) {
        await get().refreshCart();
        toast.success(`${item.newspaper_name || item.radio_name || 'Item'} added to cart`);
      }
    } catch (error) {
      const err = error as { message?: string };
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      set({ isLoading: false });
    }
  },

  removeFromCart: async (id: string | number) => {
    set({ isLoading: true });
    try {
      const success = await cartAPI.delete(id);
      if (success) {
        await get().refreshCart();
        toast.success('Removed from cart');
      }
    } catch (error) {
      toast.error('Failed to remove from cart');
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (id: string | number, quantity: number) => {
    if (quantity < 1) {
      toast.error('Quantity must be at least 1');
      return;
    }

    set({ isLoading: true });
    try {
      const result = await cartAPI.update(id, { insertions: quantity });
      if (result) {
        await get().refreshCart();
        toast.success('Quantity updated');
      }
    } catch (error) {
      toast.error('Failed to update quantity');
    } finally {
      set({ isLoading: false });
    }
  },

  clearCart: async () => {
    if (get().cart.items.length === 0) return;

    set({ isLoading: true });
    try {
      const success = await cartAPI.clear();
      if (success) {
        set({ cart: EMPTY_CART, cartCount: 0 });
        toast.success('Cart cleared');
      }

    } catch (error) {
      toast.error('Failed to clear cart');
    } finally {
      set({ isLoading: false });
    }
  },

  addCastCrewToCart: async (payload) => {
    set({ isLoading: true });
    try {
      const result = await cartAPI.addCastCrew(payload);
      if (result.cart_item_id) {
        await get().refreshCart();
        toast.success(`${payload.talent_name || 'Talent'} added to cart`);
      }
    } catch (error) {
      const err = error as { message?: string };
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      set({ isLoading: false });
    }
  },
}));
