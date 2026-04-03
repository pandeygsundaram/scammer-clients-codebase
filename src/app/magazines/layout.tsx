import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CineArtery - Magazines",
  description: "Manage your magazine ad placements",
};

export default function MagazinesLayout({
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
