import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

import Provider from "@/store/Provider";
import { AuthProvider } from "@/contexts/AuthContext";
import { CompareProvider } from "@/contexts/CompareContext";
import { CartProvider } from "@/contexts/CartContext";
import { SavedProvider } from "@/contexts/SavedContext";
import SessionProvider from "@/components/SessionProvider";
import { Toaster } from "react-hot-toast";
import { RouteTracker } from "@/components/RouteTracker"; // ✅ ADDED
import { QueryProvider } from "@/lib/QueryProvider";

const inter = Inter({ subsets: ["latin"] });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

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
      <body
        className={`${inter.className} ${poppins.className}`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <Provider>
            <SessionProvider>
              <AuthProvider>
                <CompareProvider>
                  <CartProvider>
                    <SavedProvider>
                      <Toaster position="top-right" />
                      <RouteTracker /> {/* ✅ ADDED */}
                      {children}
                    </SavedProvider>
                  </CartProvider>
                </CompareProvider>
              </AuthProvider>
            </SessionProvider>
          </Provider>
        </QueryProvider>
      </body>
    </html>
  );
}
