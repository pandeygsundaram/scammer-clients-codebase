"use client";

import { Suspense } from "react";
import SettingsPageContainer from "@/components/workspace/settings/SettingsPageContainer";

function SettingsPage() {
  return (
    <SettingsPageContainer 
      accountType="market" 
      defaultRoute="/marketing/newspaper" 
    />
  );
}

export default function SuspenseWrapper(props: any) {
  return (
    <Suspense fallback={null}>
      <SettingsPage {...props} />
    </Suspense>
  );
}
