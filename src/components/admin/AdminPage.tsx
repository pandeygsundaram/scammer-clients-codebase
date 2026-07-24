"use client";

import React from "react";
import { useUserStore } from "@/store/useUserStore";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";
import { ProducerDashboard } from "@/features/dashboard/components/producer/ProducerDashboard";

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
      <ProducerDashboard />
    </>
  );
}
