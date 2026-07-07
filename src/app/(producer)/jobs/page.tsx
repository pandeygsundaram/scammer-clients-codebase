import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

import { JobsBoardClient } from "./JobsBoardClient";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

/**
 * Non-producer "Jobs" board - the bookings the current agency/talent/vendor is
 * fulfilling across projects. Reuses the producer Booking & Call Sheet board
 * (AllBookingsBoard) in `variant="jobs"`: agency-order data + Project column.
 */
export default async function JobsPage() {
  const session = await auth();
  if (!session) {
    redirect("/auth/login");
  }

  return (
    <>
      <DefaultTopbarRegistrar />
      <main className="flex-1 overflow-y-auto">
        <JobsBoardClient />
      </main>
    </>
  );
}
