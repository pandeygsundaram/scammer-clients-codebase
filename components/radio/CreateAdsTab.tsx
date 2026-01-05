// components/radio/CreateAdsTab.tsx
'use client';

import { useEffect, useState } from 'react';
import { CreateAdsSection } from './CreateAdsSection';
import { fetchRadioStations } from '@/lib/api/radio'; // ✅ Use existing API
import toast from 'react-hot-toast';

export function CreateAdsTab() {
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFirstRadioStation();
  }, []);

  const loadFirstRadioStation = async () => {
    try {
      setIsLoading(true);
      
      // ✅ Use existing fetchRadioStations with page_size=1
      const response = await fetchRadioStations({
        media_type: 'radio',
        page_size: 1
      });
      
      if (response.data?.results && response.data.results.length > 0) {
        const firstId = response.data.results[0].id;
        setMediaId(firstId);
        console.log('✅ Loaded radio station ID:', firstId);
      } else {
        toast.error('No radio stations found. Please create a radio station first.');
      }
    } catch (error) {
      console.error('Error loading radio station:', error);
      toast.error('Failed to load radio station information');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading radio stations...</p>
        </div>
      </div>
    );
  }

  if (!mediaId) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600 mb-4">No radio stations available. Please create a radio station first.</p>
        <button
          onClick={loadFirstRadioStation}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return <CreateAdsSection mediaId={mediaId} />;
}