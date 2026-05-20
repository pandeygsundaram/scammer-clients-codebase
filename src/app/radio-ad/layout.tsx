import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";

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
    <div>
        {children}
        <Toaster position="top-right" />
    </div>
  );
}
