import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";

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
    <div>
        {children}
        <Toaster position="top-right" />
    </div>
  );
}
