"use client";

import { Suspense } from "react";
import SettingsPageContainer from "@/components/workspace/settings/SettingsPageContainer";

export default function ProducerSettings() {
  return (
    <Suspense fallback={null}>
      <SettingsPageContainer accountType="producer" defaultRoute="/movies" />
    </Suspense>
  );
}
