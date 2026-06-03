"use client";

import dynamic from "next/dynamic";

const StripBoardDashboard = dynamic(
  () => import("@/components/schedule/stripboard/StripBoardDashboard"),
  { ssr: false }
);

export default function StripBoardDashboardClient() {
  return <StripBoardDashboard />;
}
