// components/radio/CreateAdsTab.tsx
'use client';

import { CreateAdsSection } from './CreateAdsSection';

interface CreateAdsTabProps {
  mediaId: string; // Radio station ID
}

export function CreateAdsTab({ mediaId }: CreateAdsTabProps) {
  return <CreateAdsSection mediaId={mediaId} />;
}