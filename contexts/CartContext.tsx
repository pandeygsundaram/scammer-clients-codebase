'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { cartAPI, CartItemCreate, CartSummary } from '@/lib/api/cart';
import toast from 'react-hot-toast';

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

// Default empty cart
const EMPTY_CART: CartSummary = {
  items: [],
  total_items: 0,
  subtotal: 0,
  gst: 0,
  total: 0,
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    try {
      const cartData = await cartAPI.getAll();
      console.log('🔄 Cart refreshed:', cartData);
      setCart(cartData);
    } catch (error) {
      console.error('Error refreshing cart:', error);
      setCart(EMPTY_CART);
    }
  }, []);

  // Load cart on mount
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (item: CartItemCreate) => {
      try {
        setIsLoading(true);
        
        // Check if item already exists in cart (by newspaper_id)
        const existingItem = cart?.items?.find(
          (cartItem) => cartItem.newspaper_id === item.newspaper_id
        );
        
        if (existingItem) {
          toast.error('This newspaper is already in your cart');
          return;
        }

        console.log('📦 Adding to cart:', item);

        const result = await cartAPI.create(item);

        if (result) {
          console.log('✅ Item added to cart:', result);
          
          // Update cart state immediately with the new item
          setCart((prevCart) => {
            const newItems = [...prevCart.items, result];
            const subtotal = newItems.reduce((sum, item) => sum + (item.subtotal || 0), 0);
            const gst = newItems.reduce((sum, item) => sum + (item.gst || 0), 0);
            const total = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
            
            return {
              items: newItems,
              total_items: newItems.length,
              subtotal,
              gst,
              total,
            };
          });
          
          toast.success(`${item.newspaper_name || 'Item'} added to cart`);
        } else {
          toast.error('Failed to add to cart');
        }
        
      } catch (error: any) {
        console.error('❌ Error adding to cart:', error);
        toast.error(error.message || 'Failed to add to cart');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [cart]
  );

  const removeFromCart = useCallback(async (id: string | number) => {
    if (!id) {
      console.error('❌ Cannot remove item: ID is undefined');
      toast.error('Cannot remove item: Invalid ID');
      return;
    }

    try {
      setIsLoading(true);
      
      console.log('🗑️ Removing from cart:', id);
      
      const success = await cartAPI.delete(id);

      if (success) {
        // Update cart state immediately
        setCart((prevCart) => {
          const newItems = prevCart.items.filter((item) => item.id !== id);
          const subtotal = newItems.reduce((sum, item) => sum + (item.subtotal || 0), 0);
          const gst = newItems.reduce((sum, item) => sum + (item.gst || 0), 0);
          const total = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
          
          return {
            items: newItems,
            total_items: newItems.length,
            subtotal,
            gst,
            total,
          };
        });
        
        toast.success('Removed from cart');
      } else {
        toast.error('Failed to remove from cart');
      }
      
    } catch (error) {
      console.error('Error removing from cart:', error);
      toast.error('Failed to remove from cart');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateQuantity = useCallback(
    async (id: string | number, quantity: number) => {
      if (quantity < 1) {
        toast.error('Quantity must be at least 1');
        return;
      }

      try {
        setIsLoading(true);
        
        const result = await cartAPI.update(id, { insertions: quantity });

        if (result) {
          toast.success('Quantity updated');
          await refreshCart();
        } else {
          toast.error('Failed to update quantity');
        }
        
      } catch (error) {
        console.error('Error updating quantity:', error);
        toast.error('Failed to update quantity');
      } finally {
        setIsLoading(false);
      }
    },
    [refreshCart]
  );

  const clearCart = useCallback(
    async () => {
      if (!cart?.items || cart.items.length === 0) {
        toast.error('Cart is already empty');
        return;
      }

      try {
        setIsLoading(true);
        
        const success = await cartAPI.clear();

        if (success) {
          setCart(EMPTY_CART);
          toast.success('Cart cleared');
        } else {
          toast.error('Failed to clear cart');
        }
        
      } catch (error) {
        console.error('Error clearing cart:', error);
        toast.error('Failed to clear cart');
      } finally {
        setIsLoading(false);
      }
    },
    [cart]
  );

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
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
