// components/radio/CreateAdsTab.tsx
'use client';

import { CreateAdsSection } from './CreateAdsSection';

interface CreateAdsTabProps {
  mediaId: string;
}

export function CreateAdsTab({ mediaId }: CreateAdsTabProps) {
  return <CreateAdsSection mediaId={mediaId} />;
}