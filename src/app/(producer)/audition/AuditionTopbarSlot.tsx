"use client";

import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { ScriptTopbarTabs } from "@/components/home/ScriptTopbarTabs";

/**
 * Registers the audition tabs as the Topbar's leftSlot. Rendered as a child
 * of the server page; runs only on the client. Auto-clears on unmount.
 */
export function AuditionTopbarSlot() {
  const left = useMemo(
    () => <ScriptTopbarTabs projectName="Auditions" mode="audition" />,
    []
  );
  useTopbarSlot({ left });
  return null;
}
