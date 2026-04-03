// components/radio/CreateAdsSection.tsx
'use client';

import { useState } from 'react';
import { AddNewAdFormat } from './AddNewAdFormat';
import { RecentlyAddedAds } from './RecentlyAddedAds';

interface CreateAdsSectionProps {
  mediaId: string; // Radio station ID
}

export function CreateAdsSection({ mediaId }: CreateAdsSectionProps) {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdFormatCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-8">
      {/* Left - Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Format Name</h2>
        {/* ✅ Pass mediaId to AddNewAdFormat */}
        <AddNewAdFormat mediaId={mediaId} onAdFormatCreated={handleAdFormatCreated} />
      </div>

      {/* Right - Recently Added */}
      <div>
        <RecentlyAddedAds mediaId={mediaId} refreshKey={refreshKey} />
      </div>
    </div>
  );
}
