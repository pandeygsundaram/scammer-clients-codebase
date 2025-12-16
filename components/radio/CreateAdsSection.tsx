// components/radio/CreateAdsSection.tsx
'use client';

import { useState } from 'react';
import { AddNewAdFormat } from './AddNewAdFormat';
import { RecentlyAddedAds } from './RecentlyAddedAds';

export function CreateAdsSection() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdFormatCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-8">
      {/* Left - Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Format Name</h2>
        <AddNewAdFormat onAdFormatCreated={handleAdFormatCreated} />
      </div>

      {/* Right - Recently Added */}
      <div>
        <RecentlyAddedAds refreshKey={refreshKey} />
      </div>
    </div>
  );
}