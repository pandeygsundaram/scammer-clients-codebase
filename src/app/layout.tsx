import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

import SessionProvider from "@/components/SessionProvider";
import { Toaster } from "react-hot-toast";
import { RouteTracker } from "@/components/RouteTracker";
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
          <SessionProvider>
            <Toaster position="top-right" />
            <RouteTracker />
            {children}
          </SessionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
