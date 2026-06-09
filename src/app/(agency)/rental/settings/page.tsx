"use client";

import { Suspense } from "react";
import SettingsPageContainer from "@/components/workspace/settings/SettingsPageContainer";

function SettingsPage() {
  return (
    <SettingsPageContainer 
      accountType="rental" 
      defaultRoute="/rental/equipment" 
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
