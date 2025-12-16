// components/radio/CreateAdsSection.tsx
'use client';

import { useState } from 'react';
import { AddNewAdFormat } from './AddNewAdFormat';
import { RecentlyAddedAds } from './RecentlyAddedAds';

interface CreateAdsSectionProps {
  mediaId: string;
}

export function CreateAdsSection({ mediaId }: CreateAdsSectionProps) {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdFormatCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-8">
      {/* Left - Form */}
      <div>
        <AddNewAdFormat 
          mediaId={mediaId}
          onAdFormatCreated={handleAdFormatCreated} 
        />
      </div>

      {/* Right - Recently Added */}
      <div>
        <RecentlyAddedAds 
          mediaId={mediaId}
          refreshKey={refreshKey} 
        />
      </div>
    </div>
  );
}