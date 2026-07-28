"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { useUserStore } from "@/store/useUserStore";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";
import { ProducerDashboard } from "@/features/dashboard/components/producer/ProducerDashboard";
import { RentalDashboard } from "@/features/dashboard/components/rental/RentalDashboard";
import { MarketingDashboard } from "@/features/dashboard/components/marketing/MarketingDashboard";

/**
 * The home (/) dashboard, rendered for the logged-in role. `/` is the single
 * dashboard URL for every stakeholder - the correct one is chosen here rather
 * than via separate per-role routes. (Cast & Crew have their own workspace at
 * /cast-crew and are routed there by middleware.)
 */
function RoleDashboard() {
  const { data: session } = useSession();
  const stakeholder = ((session?.user as { stakeholder?: string } | undefined)?.stakeholder ?? "").toLowerCase();
  const role = ((session?.user as { role?: string } | undefined)?.role ?? "").toLowerCase();

  if (stakeholder === "rental" || role.includes("rental")) return <RentalDashboard />;
  if (stakeholder === "marketing" || role.includes("marketing") || role.includes("agency")) return <MarketingDashboard />;
  // production / producer / anything else defaults to the producer dashboard.
  return <ProducerDashboard />;
}

export default function AdminPage({ user }: { user: any }) {
  const setInitialProfile = useUserStore((s) => s.setInitialProfile);

  React.useEffect(() => {
    if (user) {
      setInitialProfile({
        name: user?.name ?? "User",
        email: user?.email ?? undefined,
        role: "Admin",
      });
    }
  }, [user, setInitialProfile]);

  return (
    <>
      <DefaultTopbarRegistrar />
      <RoleDashboard />
    </>
  );
}
