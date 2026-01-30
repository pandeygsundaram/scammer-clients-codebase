'use client';

import { NewsAgency } from '@/lib/api/newsAgency';
import { ArrowRight } from 'lucide-react';
import { useCompare } from '@/contexts/CompareContext';
import { useSaved } from '@/contexts/SavedContext';
import Image from 'next/image';

interface NewsCardProps {
  newspaper: NewsAgency;
  onViewDetails: (newspaper: NewsAgency) => void;
  viewMode?: 'grid' | 'list';
}

// Fallback images if API doesn't provide one
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80',
  'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&q=80',
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80',
  'https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?w=800&q=80',
];

export function NewsCard({ newspaper, onViewDetails, viewMode = 'grid' }: NewsCardProps) {
  const { addToCompare, isComparing, removeFromCompare } = useCompare();
  const { addToSaved, isSaved } = useSaved();

  const saved = isSaved(String(newspaper.id));
  const comparing = isComparing(newspaper.id);

  // Get image URL - prefer API image, fallback to random
  const getImageUrl = () => {
    if (newspaper.image) {
      return newspaper.image;
    }
    const hash = newspaper.id.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
  };

  // Get starting price - handle both array and single value
  const getStartingPrice = () => {
    if (Array.isArray(newspaper.starting_price)) {
      return newspaper.starting_price[0] || 0;
    }
    return newspaper.starting_price || 0;
  };

  // Helper function to safely render string values
  const safeString = (value: any, fallback: string = 'N/A'): string => {
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    return fallback;
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (comparing) {
      removeFromCompare(newspaper.id);
    } else {
      addToCompare(newspaper);
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToSaved(newspaper);
  };

  const imageUrl = getImageUrl();
  const startingPrice = getStartingPrice();

  // LIST VIEW - Matching reference design exactly - COMPACT VERSION WITH PROPER GRID
  if (viewMode === 'list') {
    return (
      <div
        className="bg-white dark:bg-card rounded-lg overflow-hidden border border-gray-200 dark:border-border hover:shadow-md transition-all duration-200 cursor-pointer"
        onClick={() => onViewDetails(newspaper)}
      >
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr_220px] gap-5 p-5 items-center">
          {/* Image - Left Side - Fixed width */}
          <div className="relative w-full h-[120px] flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
            <Image
              src={imageUrl}
              alt={newspaper.name}
              fill
              className="object-cover"
              sizes="240px"
              unoptimized={imageUrl.startsWith('http')}
            />
          </div>

          {/* Content - Middle Section */}
          <div className="flex flex-col justify-center min-w-0">
            {/* Title */}
            <h3 className="text-xl font-bold text-gray-900 dark:text-foreground mb-0.5">
              {newspaper.name}
            </h3>
            
            {/* Subtitle */}
            <p className="text-xs text-gray-600 dark:text-muted-foreground mb-3">
              {newspaper.description || `${safeString(newspaper.format, 'Premium')} - ${safeString(newspaper.location, 'Multi-city')}`}
            </p>

            {/* Stats Grid - 4 columns inline - More compact */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Readership
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {safeString(newspaper.readership)}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Circulation
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {safeString(newspaper.circulation)}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Language
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {safeString(newspaper.language)}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Schedule
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {safeString(newspaper.schedule, 'Daily')}
                </div>
              </div>
            </div>
          </div>

          {/* Price and Button - Right Side - Fixed width */}
          {/* Price and Button - Responsive Layout */}
<div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-3 mt-auto">
  {/* Price Section */}
  <div className="flex-shrink-0">
    <div className="text-[10px] text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wide">
      Starting from
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-lg font-semibold text-gray-900 dark:text-foreground">
        ₹{startingPrice.toLocaleString('en-IN')}
      </span>
    </div>
    <div className="text-[10px] text-gray-500 dark:text-muted-foreground">
      per insertion
    </div>
  </div>

  {/* View Details Button */}
  <button
    onClick={(e) => {
      e.stopPropagation();
      onViewDetails(newspaper);
    }}
    className="w-full sm:w-auto flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
  >
    View Details
    <ArrowRight className="w-3.5 h-3.5" />
  </button>
</div>
        </div>
      </div>
    );
  }

  // GRID VIEW - Clean design without hover
  return (
    <div
      className="bg-white dark:bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100 dark:border-border flex flex-col h-full cursor-pointer"
      onClick={() => onViewDetails(newspaper)}
    >
      {/* Image Section */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0">
        <Image
          src={imageUrl}
          alt={newspaper.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized={imageUrl.startsWith('http')}
        />

        {/* Feature Badge - Top Right */}
        {newspaper.features && newspaper.features.length > 0 && (
          <div className="absolute top-2 right-2 z-10">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium shadow-lg ${
                newspaper.features[0] === 'High Reach'
                  ? 'bg-emerald-500 text-white'
                  : newspaper.features[0] === 'Negotiable'
                  ? 'bg-amber-500 text-white'
                  : newspaper.features[0] === 'New'
                  ? 'bg-purple-500 text-white'
                  : 'bg-blue-500 text-white'
              }`}
            >
              {newspaper.features[0]}
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title & Description */}
        <div className="mb-3">
          <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-1 line-clamp-1">
            {newspaper.name}
          </h3>
          <p className="text-xs text-gray-600 dark:text-muted-foreground line-clamp-2">
            {newspaper.description}
          </p>
        </div>

        {/* Stats Grid - 2x2 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-4">
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Readership
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground">
              {safeString(newspaper.readership)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Circulation
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground">
              {safeString(newspaper.circulation)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Language
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground">
              {safeString(newspaper.language)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Format
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground">
              {safeString(newspaper.format)}
            </div>
          </div>
        </div>

        {/* Price and Button - Horizontal Layout - Using mt-auto for spacing */}
        <div className="flex items-center justify-between gap-3 mt-auto">
          {/* Price Section - Left */}
          <div className="flex-shrink-0">
            <div className="text-[10px] text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wide">
              Starting from
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-semibold text-gray-900 dark:text-foreground">
                ₹{startingPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground">
              per insertion
            </div>
          </div>

          {/* View Details Button - Right */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(newspaper);
            }}
            className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <span>+</span>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}