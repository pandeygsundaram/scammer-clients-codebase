// components/radio/CreateAdsTab.tsx
'use client';

import { useState } from 'react';
import { AddNewAdFormat } from './AddNewAdFormat';
import { RecentlyAddedAds } from './RecentlyAddedAds';

export function CreateAdsTab() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdFormatCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
      {/* Left: Add New Form */}
      <AddNewAdFormat onAdFormatCreated={handleAdFormatCreated} />

      {/* Right: Recently Added Ads */}
      <RecentlyAddedAds refreshKey={refreshKey} />
    </div>
  );
}