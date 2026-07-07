"use client";

import { useEffect, useState } from "react";

import { OrderDetailView } from "@/features/booking/components/OrderDetail/OrderDetailView";
import type { OrderRole } from "@/features/booking/lib/api/orderDetail";

/**
 * Client-only wrapper for the booking detail page. The view is fully
 * client-data-driven (React Query) and mounts Radix dialogs (which use `useId`);
 * deferring to after mount keeps SSR/client `useId` trees consistent (same
 * approach as the Jobs board).
 */
export function OrderDetailClient({ orderId, role }: { orderId: string; role: OrderRole }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <OrderDetailView orderId={orderId} role={role} />;
}
