import type { Metadata } from "next";
import { MarketingDashboard } from "@/features/dashboard/components/marketing/MarketingDashboard";

export const metadata: Metadata = {
  title: "Overview",
};

/**
 * Marketing agency overview.
 *
 * The (agency)/marketing layout renders the shared Topbar (via
 * TopbarWithSlots, "/marketing" is a migrated prefix) but no padding, so the
 * scroll container and spacing live here - same shape as the sibling
 * marketing workspace pages.
 */
export default function MarketingOverviewPage() {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F8F8FA]">
      <MarketingDashboard />
    </main>
  );
}
