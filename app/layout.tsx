import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/contexts/AuthContext";
import { CompareProvider } from "@/contexts/CompareContext";
import { CartProvider } from "@/contexts/CartContext"; 
import { SavedProvider } from "@/contexts/SavedContext";
import SessionProvider from "@/components/SessionProvider";
import { Toaster } from "react-hot-toast"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CineArtery - Dashboard",
  description: "CineArtery Screenplay Assistant",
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
              <CartProvider> 
                <SavedProvider> 
                  <Toaster position="top-right" />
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