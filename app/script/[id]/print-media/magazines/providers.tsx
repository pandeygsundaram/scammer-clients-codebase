// app/providers.tsx
'use client';

import { CartProvider } from '@/contexts/CartContext';
import { SavedProvider } from '@/contexts/SavedContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <SavedProvider>
        {children}
      </SavedProvider>
    </CartProvider>
  );
}
