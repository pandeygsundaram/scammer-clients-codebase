// contexts/CartContext.tsx — WITH BILLBOARD SUPPORT

"use client";

import React, {
  createContext, useContext, useState, useCallback, useEffect,
} from "react";
import { useSession } from "next-auth/react";
import { cartAPI, CartItemCreate, CartSummary } from "@/lib/api/cart";
import { API_BASE_URL, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

interface CartContextType {
  cart: CartSummary;
  cartCount: number;
  isLoading: boolean;
  addToCart: (item: CartItemCreate) => Promise<void>;
  addBillboardToCart: (billboardId: string, billboardName?: string) => Promise<void>;
  bulkAddBillboardsToCart: (billboardIds: string[]) => Promise<void>;
  removeFromCart: (id: string | number) => Promise<void>;
  updateQuantity: (id: string | number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  isBillboardInCart: (billboardId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const EMPTY_CART: CartSummary = {
  items: [], total_items: 0, subtotal: 0, gst: 0, total: 0,
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (status !== "authenticated") {
      setCart(EMPTY_CART);
      return;
    }
    try {
      const cartData = await cartAPI.getAll();
      setCart(cartData);
    } catch (error: any) {
      console.error("Error refreshing cart:", error);
      setCart(EMPTY_CART);
    }
  }, [status]);

  useEffect(() => {
    if (status === "authenticated") refreshCart();
    else if (status === "unauthenticated") setCart(EMPTY_CART);
  }, [status, refreshCart]);

  // ─── Check if billboard already in cart ────────────

  const isBillboardInCart = useCallback((billboardId: string): boolean => {
    return cart.items.some(
      (item) => item.item_type === 'billboard' && item.billboard_id === billboardId
    );
  }, [cart.items]);

  // ─── Add Billboard to Cart ─────────────────────────

  const addBillboardToCart = useCallback(async (billboardId: string, billboardName?: string) => {
    if (status !== "authenticated") {
      toast.error("Please log in to add items to cart");
      return;
    }

    // Check duplicate
    if (isBillboardInCart(billboardId)) {
      toast.error("This billboard is already in your cart");
      return;
    }

    try {
      setIsLoading(true);

      // Call billboard cart API directly
      const token = await getAuthToken();
      if (!token) throw new Error("Not authenticated");

      const response = await fetch(`${API_BASE_URL}/api/cart/producer/cart/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_type: "billboard",
          bill_board: billboardId,
        }),
      });

      const text = await response.text();
      if (!response.ok) {
        let err: any = {};
        try { err = JSON.parse(text); } catch { err = { message: text }; }
        throw new Error(err.message || err.detail || `Failed to add to cart: ${response.status}`);
      }

      const data = JSON.parse(text);
      const cartItemId = data?.data?.cart_item_id || data?.cart_item_id;

      if (cartItemId) {
        await refreshCart();
        toast.success(`${billboardName || "Billboard"} added to cart`);
      } else {
        toast.error("Failed to add billboard to cart");
      }
    } catch (error: any) {
      console.error("❌ Error adding billboard to cart:", error);
      if (error.message?.includes("already")) {
        toast.error("This billboard is already in your cart");
      } else {
        toast.error(error.message || "Failed to add to cart");
      }
    } finally {
      setIsLoading(false);
    }
  }, [status, refreshCart, isBillboardInCart]);

  // ─── Bulk Add Billboards ───────────────────────────

  const bulkAddBillboardsToCart = useCallback(async (billboardIds: string[]) => {
    if (status !== "authenticated") {
      toast.error("Please log in to add items to cart");
      return;
    }

    const newIds = billboardIds.filter((id) => !isBillboardInCart(id));
    if (newIds.length === 0) {
      toast.error("All selected billboards are already in your cart");
      return;
    }

    try {
      setIsLoading(true);

      const token = await getAuthToken();
      if (!token) throw new Error("Not authenticated");

      const response = await fetch(`${API_BASE_URL}/api/cart/producer/cart/bulk-add-billboard/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_type: "billboard",
          billboards: newIds.map((id) => ({ bill_board: id })),
        }),
      });

      const text = await response.text();
      if (!response.ok) {
        let err: any = {};
        try { err = JSON.parse(text); } catch { err = { message: text }; }
        throw new Error(err.message || `Bulk add failed: ${response.status}`);
      }

      const result = JSON.parse(text);
      await refreshCart();
      toast.success(result.message || `${newIds.length} billboard(s) added to cart`);
    } catch (error: any) {
      console.error("❌ Error bulk adding to cart:", error);
      toast.error(error.message || "Failed to add billboards to cart");
    } finally {
      setIsLoading(false);
    }
  }, [status, refreshCart, isBillboardInCart]);

  // ─── Add Print/Broadcast (existing) ────────────────

  const addToCart = useCallback(async (item: CartItemCreate) => {
    if (status !== "authenticated") {
      toast.error("Please log in to add items to cart");
      return;
    }

    try {
      setIsLoading(true);

      const itemType = item.item_type || (item.radio_id ? "broadcast" : "print");
      const mediaId = String(itemType === "broadcast" ? item.radio_id : item.newspaper_id);

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(mediaId)) {
        toast.error("Invalid media ID format.");
        return;
      }

      // Duplicate check
      const existingItem = cart?.items?.find((cartItem) => {
        if (itemType === "broadcast") return cartItem.radio_id === item.radio_id;
        return cartItem.newspaper_id === item.newspaper_id;
      });
      if (existingItem) {
        toast.error(`This ${itemType === "broadcast" ? "radio station" : "newspaper"} is already in your cart`);
        return;
      }

      const mediaName = itemType === "broadcast" ? item.radio_name : item.newspaper_name;
      const result = await cartAPI.create(item);

      if (result) {
        await refreshCart();
        toast.success(`${mediaName || "Item"} added to cart`);
      } else {
        toast.error("Failed to add to cart");
      }
    } catch (error: any) {
      console.error("❌ Error adding to cart:", error);
      toast.error(error.message || "Failed to add to cart");
    } finally {
      setIsLoading(false);
    }
  }, [cart, refreshCart, status]);

  // ─── Remove ────────────────────────────────────────

  const removeFromCart = useCallback(async (id: string | number) => {
    if (status !== "authenticated") { toast.error("Please log in"); return; }
    if (!id) { toast.error("Invalid item ID"); return; }

    try {
      setIsLoading(true);
      const success = await cartAPI.delete(id);
      if (success) {
        setCart((prev) => {
          const newItems = prev.items.filter((item) => item.id !== id);
          return {
            items: newItems, total_items: newItems.length,
            subtotal: newItems.reduce((s, i) => s + (i.subtotal || 0), 0),
            gst: newItems.reduce((s, i) => s + (i.gst || 0), 0),
            total: newItems.reduce((s, i) => s + (i.total || 0), 0),
          };
        });
        toast.success("Removed from cart");
      } else {
        toast.error("Failed to remove from cart");
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
      toast.error("Failed to remove from cart");
    } finally { setIsLoading(false); }
  }, [status]);

  // ─── Update Quantity ───────────────────────────────

  const updateQuantity = useCallback(async (id: string | number, quantity: number) => {
    if (status !== "authenticated") { toast.error("Please log in"); return; }
    if (quantity < 1) { toast.error("Quantity must be at least 1"); return; }

    try {
      setIsLoading(true);
      const result = await cartAPI.update(id, { insertions: quantity });
      if (result) { toast.success("Quantity updated"); await refreshCart(); }
      else toast.error("Failed to update quantity");
    } catch (error) {
      console.error("Error updating quantity:", error);
      toast.error("Failed to update quantity");
    } finally { setIsLoading(false); }
  }, [refreshCart, status]);

  // ─── Clear ─────────────────────────────────────────

  const clearCart = useCallback(async () => {
    if (status !== "authenticated") { toast.error("Please log in"); return; }
    if (!cart?.items?.length) { toast.error("Cart is already empty"); return; }

    try {
      setIsLoading(true);
      const success = await cartAPI.clear();
      if (success) { setCart(EMPTY_CART); toast.success("Cart cleared"); }
      else toast.error("Failed to clear cart");
    } catch (error) {
      console.error("Error clearing cart:", error);
      toast.error("Failed to clear cart");
    } finally { setIsLoading(false); }
  }, [cart, status]);

  const cartCount = cart?.total_items || 0;

  return (
    <CartContext.Provider value={{
      cart: cart || EMPTY_CART, cartCount, isLoading,
      addToCart, addBillboardToCart, bulkAddBillboardsToCart,
      removeFromCart, updateQuantity, clearCart, refreshCart,
      isBillboardInCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) throw new Error("useCart must be used within a CartProvider");
  return context;
}