// components/radio/RadioCard.tsx
'use client';

import { useState } from 'react';
import { Bookmark, GitCompare } from 'lucide-react';
import { useRadioCompare } from '@/contexts/RadioCompareContext';
import { useSaved } from '@/contexts/SavedContext';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import type { TransformedRadioStation } from '@/lib/api/radio';

interface RadioCardProps {
  station: TransformedRadioStation;
  onViewDetails: (station: TransformedRadioStation) => void;
}

export function RadioCard({ station, onViewDetails }: RadioCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addToCompare, isComparing, removeFromCompare } = useRadioCompare();
  const { addToSaved, isSaved } = useSaved();

  const saved = isSaved(station.id);
  const comparing = isComparing(station.id);

  const handleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (comparing) {
      removeFromCompare(station.id);
    } else {
      addToCompare(station);
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToSaved(station);
  };

  // ✅ Ensure all values are strings
  const displayCity = String(station.city || 'N/A');
  const displayFrequency = String(station.frequency || 'N/A');
  const displayLanguage = String(station.language || 'N/A');
  const displaySlot = String(station.slot || 'N/A');
  const displayReach = String(station.reach || 'N/A');
  const displayDescription = String(station.description || `${station.type} - ${displayCity}`);

  return (
    <div
      className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100 flex flex-col h-full cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onViewDetails(station)}
    >
      {/* Image Section */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-purple-100 to-purple-200">
        <Image
          src={station.imageUrl || 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80'}
          alt={station.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized
        />

        {/* Feature Badge - Top Right */}
        {station.tags && station.tags.length > 0 && (
          <div className="absolute top-2 right-2 z-10">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium shadow-lg ${
                station.tags[0] === 'Popular'
                  ? 'bg-orange-500 text-white'
                  : station.tags[0] === 'High Reach'
                  ? 'bg-emerald-500 text-white'
                  : station.tags[0] === 'Prime Time'
                  ? 'bg-purple-500 text-white'
                  : 'bg-blue-500 text-white'
              }`}
            >
              {station.tags[0]}
            </span>
          </div>
        )}

        {/* Hover Overlay */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className="flex gap-2.5"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ 
                  duration: 0.3,
                  ease: [0.4, 0, 0.2, 1]
                }}
              >
                <button
                  onClick={handleSave}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-lg ${
                    saved
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 inline mr-1.5 ${saved ? 'fill-current' : ''}`} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={handleCompare}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-lg ${
                    comparing
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <GitCompare className="w-3.5 h-3.5 inline mr-1.5" />
                  Compare
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Title & Description */}
        <div className="mb-3">
          <h3 className="text-base font-semibold text-gray-900 mb-1 line-clamp-1">
            {station.name}
          </h3>
          <p className="text-xs text-gray-600 line-clamp-2">
            {displayDescription}
          </p>
        </div>

        {/* Stats Grid - 2x2 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
          {/* Reach */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Reach</div>
            <div className="text-xs font-semibold text-gray-900">
              {displayReach}
            </div>
          </div>

          {/* Frequency */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Frequency</div>
            <div className="text-xs font-semibold text-gray-900">
              {displayFrequency}
            </div>
          </div>

          {/* Language */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Language</div>
            <div className="text-xs font-semibold text-gray-900">
              {displayLanguage}
            </div>
          </div>

          {/* Slot */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Slot</div>
            <div className="text-xs font-semibold text-gray-900">
              {displaySlot}
            </div>
          </div>
        </div>

        {/* Spacer to push price and button to bottom */}
        <div className="flex-grow"></div>

        {/* Price and Button - Horizontal Layout */}
        <div className="flex items-center justify-between gap-3">
          {/* Price Section - Left */}
          <div className="flex-shrink-0">
            <div className="text-[10px] text-blue-600 mb-0.5">Starting from</div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-semibold text-gray-900">
                ₹{station.price.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-[10px] text-gray-500">{station.priceLabel}</div>
          </div>

          {/* View Details Button - Right */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(station);
            }}
            className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-400 transition-colors flex items-center gap-1.5"
          >
            <span>+</span>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}