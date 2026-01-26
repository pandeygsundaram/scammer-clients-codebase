// contexts/CartContext.tsx - COMPLETE FIX WITH useSession

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useSession } from "next-auth/react";
import { cartAPI, CartItemCreate, CartSummary } from "@/lib/api/cart";
import toast from "react-hot-toast";

interface CartContextType {
  cart: CartSummary;
  cartCount: number;
  isLoading: boolean;
  addToCart: (item: CartItemCreate) => Promise<void>;
  removeFromCart: (id: string | number) => Promise<void>;
  updateQuantity: (id: string | number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const EMPTY_CART: CartSummary = {
  items: [],
  total_items: 0,
  subtotal: 0,
  gst: 0,
  total: 0,
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    // ✅ Only fetch cart if authenticated
    if (status !== "authenticated") {
      console.log(
        "⏭️ Skipping cart fetch - not authenticated (status:",
        status,
        ")",
      );
      setCart(EMPTY_CART);
      return;
    }

    try {
      const cartData = await cartAPI.getAll();
      console.log("🔄 Cart refreshed:", cartData);
      setCart(cartData);
    } catch (error: any) {
      console.error("Error refreshing cart:", error);

      // Handle auth errors silently
      if (
        error.message?.includes("401") ||
        error.message?.includes("Session expired")
      ) {
        console.warn("⚠️ Cart fetch failed - authentication issue");
        setCart(EMPTY_CART);
        return;
      }

      // Handle 500 errors gracefully
      if (error.message?.includes("500")) {
        console.warn("⚠️ Cart API returned 500 - using empty cart");
      }

      setCart(EMPTY_CART);
    }
  }, [status]);

  // ✅ Only refresh cart when authenticated
  useEffect(() => {
    if (status === "authenticated") {
      console.log("✅ User authenticated - fetching cart");
      refreshCart();
    } else if (status === "unauthenticated") {
      console.log("⏭️ User not authenticated - clearing cart");
      setCart(EMPTY_CART);
    } else {
      console.log("⏳ Auth status loading...");
    }
  }, [status, refreshCart]);

  const addToCart = useCallback(
    async (item: CartItemCreate) => {
      // ✅ Check authentication first
      if (status !== "authenticated") {
        toast.error("Please log in to add items to cart");
        return;
      }

      try {
        setIsLoading(true);

        const itemType =
          item.item_type || (item.radio_id ? "broadcast" : "print");
        const mediaId = String(
          itemType === "broadcast" ? item.radio_id : item.newspaper_id,
        );

        // Validate UUID format
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(mediaId)) {
          const mediaType =
            itemType === "broadcast" ? "radio station" : "newspaper";
          toast.error(
            `Invalid ${mediaType} ID. Please ensure you are using real ${mediaType}s from the API.`,
          );
          console.error("❌ Invalid UUID:", mediaId);
          return;
        }

        // Check if item already exists in cart
        const existingItem = cart?.items?.find((cartItem) => {
          if (itemType === "broadcast") {
            return cartItem.radio_id === item.radio_id;
          } else {
            return cartItem.newspaper_id === item.newspaper_id;
          }
        });

        if (existingItem) {
          const mediaType =
            itemType === "broadcast" ? "radio station" : "newspaper";
          toast.error(`This ${mediaType} is already in your cart`);
          return;
        }

        const mediaName =
          itemType === "broadcast" ? item.radio_name : item.newspaper_name;
        console.log(`📦 Adding ${itemType} to cart:`, item);

        const result = await cartAPI.create(item);

        if (result) {
          console.log("✅ Item added to cart:", result);

          // Refresh cart from server to get accurate data
          await refreshCart();

          toast.success(`${mediaName || "Item"} added to cart`);
        } else {
          toast.error("Failed to add to cart");
        }
      } catch (error: any) {
        console.error("❌ Error adding to cart:", error);

        // Better error messages
        if (
          error.message?.includes("UUID") ||
          error.message?.includes("Invalid pk")
        ) {
          toast.error(
            error.message ||
              "Invalid media ID format. Please use real media from the API.",
          );
        } else if (error.message?.includes("401")) {
          toast.error("Authentication failed. Please log in again.");
        } else if (error.message?.includes("500")) {
          toast.error("Server error. Please try again later.");
        } else if (error.message?.includes("not found")) {
          toast.error(error.message);
        } else {
          toast.error(error.message || "Failed to add to cart");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [cart, refreshCart, status],
  );

  const removeFromCart = useCallback(
    async (id: string | number) => {
      if (status !== "authenticated") {
        toast.error("Please log in to manage cart");
        return;
      }

      if (!id) {
        console.error("❌ Cannot remove item: ID is undefined");
        toast.error("Cannot remove item: Invalid ID");
        return;
      }

      try {
        setIsLoading(true);

        console.log("🗑️ Removing from cart:", id);

        const success = await cartAPI.delete(id);

        if (success) {
          setCart((prevCart) => {
            const newItems = prevCart.items.filter((item) => item.id !== id);
            const subtotal = newItems.reduce(
              (sum, item) => sum + (item.subtotal || 0),
              0,
            );
            const gst = newItems.reduce(
              (sum, item) => sum + (item.gst || 0),
              0,
            );
            const total = newItems.reduce(
              (sum, item) => sum + (item.total || 0),
              0,
            );

            return {
              items: newItems,
              total_items: newItems.length,
              subtotal,
              gst,
              total,
            };
          });

          toast.success("Removed from cart");
        } else {
          toast.error("Failed to remove from cart");
        }
      } catch (error) {
        console.error("Error removing from cart:", error);
        toast.error("Failed to remove from cart");
      } finally {
        setIsLoading(false);
      }
    },
    [status],
  );

  const updateQuantity = useCallback(
    async (id: string | number, quantity: number) => {
      if (status !== "authenticated") {
        toast.error("Please log in to update cart");
        return;
      }

      if (quantity < 1) {
        toast.error("Quantity must be at least 1");
        return;
      }

      try {
        setIsLoading(true);

        const result = await cartAPI.update(id, { insertions: quantity });

        if (result) {
          toast.success("Quantity updated");
          await refreshCart();
        } else {
          toast.error("Failed to update quantity");
        }
      } catch (error) {
        console.error("Error updating quantity:", error);
        toast.error("Failed to update quantity");
      } finally {
        setIsLoading(false);
      }
    },
    [refreshCart, status],
  );

  const clearCart = useCallback(async () => {
    if (status !== "authenticated") {
      toast.error("Please log in to clear cart");
      return;
    }

    if (!cart?.items || cart.items.length === 0) {
      toast.error("Cart is already empty");
      return;
    }

    try {
      setIsLoading(true);

      const success = await cartAPI.clear();

      if (success) {
        setCart(EMPTY_CART);
        toast.success("Cart cleared");
      } else {
        toast.error("Failed to clear cart");
      }
    } catch (error) {
      console.error("Error clearing cart:", error);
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
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
