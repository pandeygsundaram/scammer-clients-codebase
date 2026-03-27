import type { Metadata } from "next";
// FONT_DISABLED import { Inter } from "next/font/google";
import "../globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { CompareProvider } from "@/contexts/CompareContext";
import { CartProvider } from "@/contexts/CartContext";
import { SavedProvider } from "@/contexts/SavedContext";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CineArtery - Film Production Management",
  description: "Manage your film production workflow",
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
          <SavedProvider>
            <CompareProvider>
              <CartProvider>
                {children}
                <Toaster position="top-right" />
              </CartProvider>
            </CompareProvider>
          </SavedProvider>
        </AuthProvider>
      </body>
    </html>
  );
}