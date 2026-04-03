import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CineArtery - Radio Ads",
  description: "Manage your radio advertising campaigns",
};

export default function RadioAdLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={inter.className}>
        {children}
        <Toaster position="top-right" />
    </div>
  );
}
