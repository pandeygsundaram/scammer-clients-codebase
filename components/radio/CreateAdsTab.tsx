'use client';

import { useEffect, useState } from 'react';
import { CreateAdsSection } from './CreateAdsSection';
import { newspapersAPI } from '@/lib/api/newspapers';
import toast from 'react-hot-toast';

export function CreateAdsTab() {
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFirstNewspaper();
  }, []);

  const loadFirstNewspaper = async () => {
    try {
      setIsLoading(true);
      const firstId = await newspapersAPI.getFirst();
      
      if (firstId) {
        setMediaId(firstId);
      } else {
        toast.error('No media found. Please create a newspaper/radio station first.');
      }
    } catch (error) {
      console.error('Error loading media:', error);
      toast.error('Failed to load media information');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!mediaId) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600 mb-4">No media available. Please create a newspaper or radio station first.</p>
        <button
          onClick={loadFirstNewspaper}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return <CreateAdsSection mediaId={mediaId} />;
}