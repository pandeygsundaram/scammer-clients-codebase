import { RentalDashboard } from "@/features/dashboard/components/rental/RentalDashboard";

/**
 * /rental/overview - the rental agency landing screen. The (agency)/rental
 * layout already renders the sidebar and the shared topbar (the /rental prefix
 * is migrated in TopbarWithSlots), and provides no padding, so the dashboard
 * owns its own page padding.
 */
export default function RentalOverviewPage() {
  return (
    <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
      <RentalDashboard />
    </main>
  );
}
