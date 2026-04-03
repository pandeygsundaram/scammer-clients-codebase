// components/tv/TVCard.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Star, Users, MapPin, Bookmark, Eye, GitCompare, Check } from 'lucide-react';
import { useSavedStore } from '@/store/useSavedStore';

import { useTVStore } from '@/features/tv/store/useTVStore';
import { cn } from '@/lib/utils';
import type { TransformedTVStation } from '@/features/tv/api/tv';

interface TVCardProps {
  station: TransformedTVStation;
  onViewDetails: (station: TransformedTVStation) => void;
}

export function TVCard({ station, onViewDetails }: TVCardProps) {
  const { addToSaved, removeFromSaved, isSaved } = useSavedStore();
  const { isComparing, addToCompare, removeFromCompare } = useTVStore();
  const [imageError, setImageError] = useState(false);

  const saved = isSaved(station.id);
  const comparing = isComparing(station.id);

  const handleToggleSaved = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (saved) {
      removeFromSaved(station.id);
    } else {
      addToSaved(station);
    }
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (comparing) {
      removeFromCompare(station.id);
    } else {
      addToCompare(station);
    }
  };

  return (
    <div className="group bg-white dark:bg-card rounded-xl border border-border hover:border-blue-300 hover:shadow-lg transition-all duration-200 overflow-hidden cursor-pointer">
      {/* Image Section */}
      <div className="relative h-44 bg-gradient-to-br from-blue-50 to-purple-50 overflow-hidden">
        {!imageError && station.imageUrl ? (
          <Image
            src={station.imageUrl}
            alt={station.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl mb-2">📺</div>
              <div className="text-sm font-semibold text-gray-700">{station.name}</div>
            </div>
          </div>
        )}
        
        {/* Top badges */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {station.tags.includes('Popular') && (
              <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-medium rounded">
                ✓ Popular
              </span>
            )}
            {station.tags.includes('High Reach') && (
              <span className="px-2 py-0.5 bg-blue-500 text-white text-xs font-medium rounded">
                High Reach
              </span>
            )}
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-1.5">
            <button
              onClick={handleToggleSaved}
              className={cn(
                "p-1.5 rounded-lg backdrop-blur-sm transition-all",
                saved
                  ? "bg-yellow-500 text-white"
                  : "bg-white/90 text-gray-700 hover:bg-yellow-500 hover:text-white"
              )}
            >
              <Bookmark className={cn("w-3.5 h-3.5", saved && "fill-current")} />
            </button>
            <button
              onClick={handleToggleCompare}
              className={cn(
                "p-1.5 rounded-lg backdrop-blur-sm transition-all",
                comparing
                  ? "bg-blue-600 text-white"
                  : "bg-white/90 text-gray-700 hover:bg-blue-600 hover:text-white"
              )}
            >
              {comparing ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <GitCompare className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="absolute bottom-2 right-2 px-2.5 py-1 bg-white/95 backdrop-blur-sm rounded-lg" suppressHydrationWarning>
          <div className="text-xs font-bold text-gray-900 font-['Poppins']">₹{station.price.toLocaleString('en-IN')}</div>
          <div className="text-[10px] text-gray-600 font-['Poppins']">{station.priceLabel}</div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-3">
        {/* Title */}
        <h3 className="text-sm font-bold text-foreground mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
          {station.name}
        </h3>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
          {station.description}
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs">
            <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <span className="text-gray-700 font-medium truncate">{station.city}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Users className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
            <span className="text-gray-700 font-medium">{station.reach}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Star className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 fill-yellow-500" />
            <span className="text-gray-700 font-medium">{station.rating}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-gray-600 truncate capitalize">{station.language}</span>
          </div>
        </div>

        {/* View Details Button */}
        <button
          onClick={() => onViewDetails(station)}
          className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors group"
        >
          <Eye className="w-3.5 h-3.5" />
          View Details
        </button>
      </div>
    </div>
  );
}
