// contexts/CartContext.tsx

"use client";

import React, {
  createContext, useContext, useState, useCallback, useEffect,
} from "react";
import { useSession } from "next-auth/react";
import { cartAPI, CartItemCreate, CartSummary } from "@/lib/api/cart";
import { API_BASE_URL, getAuthToken } from "@/lib/api/config";
import {
  printMasterProducerAPI,
  type PMAddToCartPayload,
} from "@/lib/api/printMasterProducer";
import toast from "react-hot-toast";

// ─── Context type ─────────────────────────────────────────────────────────────

interface CartContextType {
  cart: CartSummary;
  cartCount: number;
  isLoading: boolean;

  // Print / Broadcast
  addToCart: (item: CartItemCreate) => Promise<void>;

  // Billboard
  addBillboardToCart: (billboardId: string, billboardName?: string) => Promise<void>;
  bulkAddBillboardsToCart: (billboardIds: string[]) => Promise<void>;
  isBillboardInCart: (billboardId: string) => boolean;

  // Social Media
  addSocialMediaToCart: (adId: string, adName?: string) => Promise<void>;
  isSocialMediaInCart: (adId: string) => boolean;

  // SEO / Public Presence
  addSEOToCart: (
    serviceId: string,
    addOns?: Array<{ add_on: string; quantity: number }>,
    serviceName?: string,
  ) => Promise<void>;
  isSEOInCart: (serviceId: string) => boolean;

  // Print Master (Posters, Flex, Standee, Merch, ID Card)
  addPrintMasterToCart: (
    payload: PMAddToCartPayload,
    assetName?: string,
  ) => Promise<string | null>;
  isPrintMasterInCart: (assetId: string) => boolean;

  // Common
  removeFromCart: (id: string | number) => Promise<void>;
  updateQuantity: (id: string | number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const EMPTY_CART: CartSummary = {
  items: [], total_items: 0, subtotal: 0, gst: 0, total: 0,
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [cart, setCart]           = useState<CartSummary>(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(false);

  // ── Refresh ──────────────────────────────────────────────────────────────────

  const refreshCart = useCallback(async () => {
    if (status !== "authenticated") { setCart(EMPTY_CART); return; }
    try {
      const data = await cartAPI.getAll();
      setCart(data);
    } catch (err: any) {
      console.error("Error refreshing cart:", err);
      setCart(EMPTY_CART);
    }
  }, [status]);

  useEffect(() => {
    if (status === "authenticated")        refreshCart();
    else if (status === "unauthenticated") setCart(EMPTY_CART);
  }, [status, refreshCart]);

  // ── In-cart helpers ───────────────────────────────────────────────────────────

  const isBillboardInCart = useCallback(
    (billboardId: string) =>
      cart.items.some((i) => i.item_type === "billboard" && i.billboard_id === billboardId),
    [cart.items],
  );

  const isSocialMediaInCart = useCallback(
    (adId: string) =>
      cart.items.some((i) => i.item_type === "socialmedia" && i.socialmedia_ad_id === adId),
    [cart.items],
  );

  const isSEOInCart = useCallback(
    (serviceId: string) =>
      cart.items.some((i) => i.item_type === "seo" && i.seo_service_id === serviceId),
    [cart.items],
  );

  const isPrintMasterInCart = useCallback(
    (assetId: string) =>
      cart.items.some(
        (i) =>
          i.item_type === "printmaster" &&
          (i.media_asset === assetId || i.bill_board === assetId),
      ),
    [cart.items],
  );

  // ── Add Print / Broadcast ─────────────────────────────────────────────────────

  const addToCart = useCallback(
    async (item: CartItemCreate) => {
      if (status !== "authenticated") {
        toast.error("Please log in to add items to cart");
        return;
      }
      try {
        setIsLoading(true);

        const itemType = item.item_type || (item.radio_id ? "broadcast" : "print");
        const mediaId  = String(
          itemType === "broadcast" ? item.radio_id : item.newspaper_id,
        );

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(mediaId)) { toast.error("Invalid media ID format."); return; }

        const already = cart.items.find((ci) =>
          itemType === "broadcast"
            ? ci.radio_id     === item.radio_id
            : ci.newspaper_id === item.newspaper_id,
        );
        if (already) {
          toast.error(
            `This ${itemType === "broadcast" ? "radio station" : "newspaper"} is already in your cart`,
          );
          return;
        }

        const result = await cartAPI.create(item);
        if (result) {
          await refreshCart();
          toast.success(
            `${itemType === "broadcast" ? item.radio_name : item.newspaper_name || "Item"} added to cart`,
          );
        } else {
          toast.error("Failed to add to cart");
        }
      } catch (err: any) {
        console.error("❌ addToCart:", err);
        toast.error(err.message || "Failed to add to cart");
      } finally {
        setIsLoading(false);
      }
    },
    [cart.items, refreshCart, status],
  );

  // ── Add Billboard ──────────────────────────────────────────────────────────────

  const addBillboardToCart = useCallback(
    async (billboardId: string, billboardName?: string) => {
      if (status !== "authenticated") { toast.error("Please log in to add items to cart"); return; }
      if (isBillboardInCart(billboardId)) { toast.error("This billboard is already in your cart"); return; }
      try {
        setIsLoading(true);
        const token = await getAuthToken();
        if (!token) throw new Error("Not authenticated");

        const response = await fetch(`${API_BASE_URL}/api/cart/producer/cart/`, {
          method:  "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body:    JSON.stringify({ item_type: "billboard", bill_board: billboardId }),
        });

        const text = await response.text();
        if (!response.ok) {
          let err: any = {};
          try { err = JSON.parse(text); } catch { err = { message: text }; }
          throw new Error(err.message || err.detail || `Failed: ${response.status}`);
        }

        const data       = JSON.parse(text);
        const cartItemId = data?.data?.cart_item_id || data?.cart_item_id;
        if (cartItemId) {
          await refreshCart();
          toast.success(`${billboardName || "Billboard"} added to cart`);
        } else {
          toast.error("Failed to add billboard to cart");
        }
      } catch (err: any) {
        console.error("❌ addBillboardToCart:", err);
        toast.error(
          err.message?.toLowerCase().includes("already")
            ? "This billboard is already in your cart"
            : err.message || "Failed to add to cart",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [status, refreshCart, isBillboardInCart],
  );

  // ── Bulk Add Billboards ────────────────────────────────────────────────────────

  const bulkAddBillboardsToCart = useCallback(
    async (billboardIds: string[]) => {
      if (status !== "authenticated") { toast.error("Please log in to add items to cart"); return; }
      const newIds = billboardIds.filter((id) => !isBillboardInCart(id));
      if (newIds.length === 0) { toast.error("All selected billboards are already in your cart"); return; }
      try {
        setIsLoading(true);
        const token = await getAuthToken();
        if (!token) throw new Error("Not authenticated");

        const response = await fetch(`${API_BASE_URL}/api/cart/producer/cart/bulk-add-billboard/`, {
          method:  "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body:    JSON.stringify({
            item_type:  "billboard",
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
      } catch (err: any) {
        console.error("❌ bulkAddBillboardsToCart:", err);
        toast.error(err.message || "Failed to add billboards to cart");
      } finally {
        setIsLoading(false);
      }
    },
    [status, refreshCart, isBillboardInCart],
  );

  // ── Add Social Media ───────────────────────────────────────────────────────────

  const addSocialMediaToCart = useCallback(
    async (adId: string, adName?: string) => {
      if (status !== "authenticated") { toast.error("Please log in to add items to cart"); return; }
      if (isSocialMediaInCart(adId)) { toast.error("This social media package is already in your cart"); return; }
      try {
        setIsLoading(true);
        await cartAPI.addSocialMedia(adId);
        await refreshCart();
        toast.success(`${adName || "Package"} added to cart`);
      } catch (err: any) {
        console.error("❌ addSocialMediaToCart:", err);
        toast.error(
          err.message?.toLowerCase().includes("already")
            ? "This package is already in your cart"
            : err.message || "Failed to add to cart",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [status, refreshCart, isSocialMediaInCart],
  );

  // ── Add SEO / Public Presence ──────────────────────────────────────────────────

  const addSEOToCart = useCallback(
    async (
      serviceId: string,
      addOns: Array<{ add_on: string; quantity: number }> = [],
      serviceName?: string,
    ) => {
      if (status !== "authenticated") { toast.error("Please log in to add items to cart"); return; }
      if (isSEOInCart(serviceId)) { toast.error("This service is already in your cart"); return; }
      try {
        setIsLoading(true);
        await cartAPI.addSEO(serviceId, addOns);
        await refreshCart();
        toast.success(`${serviceName || "Service"} added to cart`);
      } catch (err: any) {
        console.error("❌ addSEOToCart:", err);
        toast.error(
          err.message?.toLowerCase().includes("already")
            ? "This service is already in your cart"
            : err.message || "Failed to add to cart",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [status, refreshCart, isSEOInCart],
  );

  // ── Add Print Master (Poster / Flex / Standee / Merch / ID Card) ──────────────
  // Returns the cart_item_id so the caller (ProductDetailDrawer) can
  // immediately fire the PATCH call to attach format / dimension / price_rules.

  const addPrintMasterToCart = useCallback(
    async (
      payload: PMAddToCartPayload,
      assetName?: string,
    ): Promise<string | null> => {
      if (status !== "authenticated") {
        toast.error("Please log in to add items to cart");
        return null;
      }

      // Duplicate check — use media_asset or bill_board depending on the payload
      const assetId = payload.media_asset ?? payload.bill_board ?? "";
      if (assetId && isPrintMasterInCart(assetId)) {
        toast.error(`${assetName || "This item"} is already in your cart`);
        return null;
      }

      try {
        setIsLoading(true);
        const res = await printMasterProducerAPI.addToCart(payload);
        // Don't refresh immediately — caller may PATCH next; refresh after that
        return res.cart_item_id || null;
      } catch (err: any) {
        console.error("❌ addPrintMasterToCart:", err);
        toast.error(
          err.message?.toLowerCase().includes("already")
            ? `${assetName || "This item"} is already in your cart`
            : err.message || "Failed to add to cart",
        );
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [status, isPrintMasterInCart],
  );

  // ── Remove ─────────────────────────────────────────────────────────────────────

  const removeFromCart = useCallback(
    async (id: string | number) => {
      if (status !== "authenticated") { toast.error("Please log in"); return; }
      if (!id) { toast.error("Invalid item ID"); return; }
      try {
        setIsLoading(true);
        const success = await cartAPI.delete(id);
        if (success) {
          setCart((prev) => {
            const newItems = prev.items.filter((item) => item.id !== id);
            return {
              items:       newItems,
              total_items: newItems.length,
              subtotal:    newItems.reduce((s, i) => s + (i.subtotal || 0), 0),
              gst:         newItems.reduce((s, i) => s + (i.gst     || 0), 0),
              total:       newItems.reduce((s, i) => s + (i.total   || 0), 0),
            };
          });
          toast.success("Removed from cart");
        } else {
          toast.error("Failed to remove from cart");
        }
      } catch (err) {
        console.error("Error removing from cart:", err);
        toast.error("Failed to remove from cart");
      } finally {
        setIsLoading(false);
      }
    },
    [status],
  );

  // ── Update Quantity ────────────────────────────────────────────────────────────

  const updateQuantity = useCallback(
    async (id: string | number, quantity: number) => {
      if (status !== "authenticated") { toast.error("Please log in"); return; }
      if (quantity < 1) { toast.error("Quantity must be at least 1"); return; }
      try {
        setIsLoading(true);
        const result = await cartAPI.update(id, { insertions: quantity });
        if (result) { toast.success("Quantity updated"); await refreshCart(); }
        else toast.error("Failed to update quantity");
      } catch (err) {
        console.error("Error updating quantity:", err);
        toast.error("Failed to update quantity");
      } finally {
        setIsLoading(false);
      }
    },
    [refreshCart, status],
  );

  // ── Clear ──────────────────────────────────────────────────────────────────────

  const clearCart = useCallback(async () => {
    if (status !== "authenticated") { toast.error("Please log in"); return; }
    if (!cart?.items?.length) { toast.error("Cart is already empty"); return; }
    try {
      setIsLoading(true);
      const success = await cartAPI.clear();
      if (success) { setCart(EMPTY_CART); toast.success("Cart cleared"); }
      else toast.error("Failed to clear cart");
    } catch (err) {
      console.error("Error clearing cart:", err);
      toast.error("Failed to clear cart");
    } finally {
      setIsLoading(false);
    }
  }, [cart, status]);

  const cartCount = cart?.total_items || 0;

  return (
    <CartContext.Provider
      value={{
        cart: cart || EMPTY_CART,
        cartCount,
        isLoading,
        addToCart,
        addBillboardToCart,
        bulkAddBillboardsToCart,
        isBillboardInCart,
        addSocialMediaToCart,
        isSocialMediaInCart,
        addSEOToCart,
        isSEOInCart,
        addPrintMasterToCart,
        isPrintMasterInCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined)
    throw new Error("useCart must be used within a CartProvider");
  return context;
}