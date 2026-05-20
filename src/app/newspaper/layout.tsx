import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "CineArtery - News Advertisements",
  description: "Manage your news agency ad inventory",
};

export default function NewspaperLayout({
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
