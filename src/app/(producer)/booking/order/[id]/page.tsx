import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";
import { OrderDetailClient } from "./OrderDetailClient";
import type { OrderRole } from "@/features/booking/lib/api/orderDetail";

/**
 * Booking "View Details" page. Works for both producer and non-producer via the
 * `?role=` query param (defaults to producer); the role selects the detail
 * endpoint and drives the role-aware header actions.
 */
export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ role?: string }>;
}) {
  const session = await auth();
  if (!session) {
    redirect("/auth/login");
  }

  const { id } = await params;
  const { role } = await searchParams;
  const orderRole: OrderRole = role === "jobs" ? "jobs" : "producer";

  return (
    <>
      <DefaultTopbarRegistrar />
      <main className="flex-1 overflow-y-auto bg-indigo-50/10">
        <OrderDetailClient orderId={id} role={orderRole} />
      </main>
    </>
  );
}
