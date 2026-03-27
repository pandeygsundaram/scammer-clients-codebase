// app/(producer)/budget/_components/BudgetAccessGrant.tsx
"use client";

import { useEffect } from "react";

export function BudgetAccessGrant() {
  useEffect(() => {
    sessionStorage.setItem("producerBudgetAccessEnabled", "true");
  }, []);
  return null;
}