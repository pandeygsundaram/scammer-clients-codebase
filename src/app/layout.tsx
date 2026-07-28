import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import SessionProvider from "@/components/SessionProvider";
import { Toaster } from "react-hot-toast";
import { RouteTracker } from "@/components/RouteTracker";
import { ReactivationWelcome } from "@/components/ReactivationWelcome";
import { QueryProvider } from "@/lib/QueryProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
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
        className={`${inter.variable} ${inter.className}`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <SessionProvider>
            <Toaster position="top-right" />
            <RouteTracker />
            <ReactivationWelcome />
            {children}
          </SessionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
