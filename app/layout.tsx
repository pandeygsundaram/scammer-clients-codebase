// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/contexts/AuthContext";
import { CompareProvider } from "@/contexts/CompareContext";
import { CartProvider } from "@/contexts/CartContext"; // ✅ ADD THIS
import { SavedProvider } from "@/contexts/SavedContext"; // ✅ ADD THIS IF YOU HAVE IT
import SessionProvider from "@/components/SessionProvider";
import { Toaster } from "react-hot-toast"; // ✅ ADD THIS

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Your App",
  description: "Your app description",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <SessionProvider>
          <AuthProvider>
            <CompareProvider>
              <CartProvider> {/* ✅ ADD THIS */}
                <SavedProvider> {/* ✅ ADD THIS IF YOU HAVE SavedProvider */}
                  <Toaster position="top-right" /> {/* ✅ ADD THIS */}
                  {children}
                </SavedProvider>
              </CartProvider>
            </CompareProvider>
          </AuthProvider>
        </SessionProvider>
      </body>
    </html>
  );
}