"use client";

import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { ScheduleTopbarTabs } from "@/components/schedule/ScheduleTopbarTabs";

interface Props {
  // Project name/version are now rendered persistently by the Topbar itself
  // (from the selected movie), so they're no longer forwarded here. Props are
  // kept for call-site compatibility.
  projectName?: string;
  version?: string;
}

export function ScheduleTopbarSlot(_props: Props) {
  const left = useMemo(() => <ScheduleTopbarTabs />, []);
  useTopbarSlot({ left });
  return null;
}
