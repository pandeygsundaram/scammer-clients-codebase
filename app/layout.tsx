import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { CompareProvider } from '@/contexts/CompareContext';
import { SavedProvider } from '@/contexts/SavedContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CineArtery - Media Planning Platform',
  description: 'Professional media planning and advertising solutions',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <CompareProvider>
              <SavedProvider>
                {children}
                <Toaster position="top-right" />
              </SavedProvider>
            </CompareProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}