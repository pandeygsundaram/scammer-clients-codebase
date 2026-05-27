"use client";

import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { BudgetTopbarTabs } from "@/components/budget/BudgetTopbarTabs";

interface Props {
  // Project name/version now render persistently in the Topbar (from the
  // selected movie). Props kept for call-site compatibility.
  projectName?: string;
  version?: string;
}

export function BudgetTopbarSlot(_props: Props) {
  const left = useMemo(() => <BudgetTopbarTabs />, []);
  useTopbarSlot({ left });
  return null;
}
