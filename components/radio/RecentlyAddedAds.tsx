// components/radio/RecentlyAddedAds.tsx - FIXED WITH MEDIA FILTER
'use client';

import { useState, useEffect } from 'react';
import { radioAdFormatAPI } from '@/lib/api/radioAdFormat';
import { AdFormat } from '@/types/radio';
import { Edit2, Trash2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

interface RecentlyAddedAdsProps {
  mediaId: string; // Filter by radio station
  refreshKey: number;
}

export function RecentlyAddedAds({ mediaId, refreshKey }: RecentlyAddedAdsProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFormats();
  }, [refreshKey, mediaId]);

  const loadFormats = async () => {
    try {
      setIsLoading(true);
      const response = await radioAdFormatAPI.getAll();
      
      const data = response.data;
      let items: AdFormat[] = [];

      if (Array.isArray(data)) {
        items = data;
      } else if ('results' in data && Array.isArray(data.results)) {
        items = data.results;
      } else if ('ad_formats' in data && Array.isArray(data.ad_formats)) {
        items = data.ad_formats;
      }

      // ✅ FILTER by mediaId
      const filteredItems = items.filter(item => item.media === mediaId);

      // Sort by creation date
      const sorted = filteredItems.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });

      setFormats(sorted.slice(0, 10));
    } catch (error) {
      console.error('Error loading formats:', error);
      setFormats([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await radioAdFormatAPI.delete(id);
      toast.success('Format deleted');
      loadFormats();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete';
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-1">Recently Added Ads</h3>
        <p className="text-sm text-gray-500 mb-5">Your latest ad format additions with pricing</p>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-gray-100 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-900 mb-1">Recently Added Ads</h3>
      <p className="text-sm text-gray-500 mb-5">Your latest ad format additions with pricing</p>

      {formats.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No ad formats yet for this station</p>
        </div>
      ) : (
        <div className="space-y-4">
          {formats.map(format => (
            <FormatCard
              key={format.id}
              format={format}
              onDelete={() => handleDelete(format.id, format.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FormatCard({ format, onDelete }: { format: AdFormat; onDelete: () => void }) {
  const unit = format.duration_unit === 'second' ? 's' : '';
  const unitFull = format.duration_unit === 'second' ? 'sec' : 'min';

  const getDurationRange = () => {
    if (format.duration_option === 'range') {
      return `${format.min_duration || 0}${unit} - ${format.max_duration || 0}${unit}`;
    }
    return null;
  };

  const getDurationChips = () => {
    if (format.duration_option === 'fixed' && format.adformat_fixed_price?.length) {
      return format.adformat_fixed_price.map(fp => ({
        duration: fp.duration,
        price: fp.price,
      }));
    }
    return [];
  };

  const getBaseRate = () => {
    const price = format.price || 0;
    const baseDuration = format.base_duration || 1;
    const rate = (price / baseDuration).toFixed(2);
    return {
      rate: `₹${rate}/${unitFull}`,
      total: `₹${price.toLocaleString('en-IN')} @ ${baseDuration}${unit}`
    };
  };

  const baseRate = getBaseRate();
  const durationRange = getDurationRange();
  const chips = getDurationChips();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-2.5">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-semibold text-gray-900">{format.name}</h4>
            <span className={`px-2 py-0.5 text-xs font-medium rounded ${
              format.is_active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              {format.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          {format.description && (
            <p className="text-xs text-gray-600">{format.description}</p>
          )}
        </div>
        <div className="flex items-center gap-1 ml-3">
          <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
            <Edit2 className="w-3.5 h-3.5 text-gray-600" />
          </button>
          <button onClick={onDelete} className="p-1.5 hover:bg-red-50 rounded transition-colors">
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
          </button>
        </div>
      </div>

      {/* Duration Range */}
      {durationRange && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2.5">
          <Clock className="w-3.5 h-3.5" />
          <span>{durationRange}</span>
        </div>
      )}

      {/* Duration Chips */}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {chips.map((chip, idx) => (
            <span key={idx} className="px-2 py-0.5 bg-gray-100 border border-gray-200 text-gray-700 text-xs font-medium rounded">
              {chip.duration}{unit}
            </span>
          ))}
        </div>
      )}

      {/* Base Rate */}
      <div className="text-xs text-gray-600 mb-2.5">
        <span className="text-gray-500">Base:</span>{' '}
        <span className="font-semibold text-gray-900">{baseRate.rate}</span>{' '}
        <span className="text-gray-500">{baseRate.total}</span>
      </div>

      {/* Price Boxes */}
      {chips.length > 0 && (
        <div className="space-y-1.5">
          {chips.map((chip, idx) => {
            const perUnit = (chip.price / chip.duration).toFixed(2);
            return (
              <div key={idx} className="text-xs bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5">
                <span className="font-semibold text-gray-900">{chip.duration}{unit}:</span>{' '}
                <span className="text-blue-600">₹{chip.price.toLocaleString('en-IN')}</span>{' '}
                <span className="text-gray-500">(₹{perUnit}/{unitFull})</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}