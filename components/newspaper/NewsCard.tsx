'use client';

import { useState } from 'react';
import { NewsAgency } from '@/lib/api/newsAgency';
import { Bookmark, GitCompare } from 'lucide-react';
import { useCompare } from '@/contexts/CompareContext';
import { useSaved } from '@/contexts/SavedContext';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

interface NewsCardProps {
  newspaper: NewsAgency;
  onViewDetails: (newspaper: NewsAgency) => void;
}

// Fallback images if API doesn't provide one
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80',
  'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&q=80',
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80',
  'https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?w=800&q=80',
];

export function NewsCard({ newspaper, onViewDetails }: NewsCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addToCompare, isComparing, removeFromCompare } = useCompare();
  const { addToSaved, isSaved } = useSaved();

  const saved = isSaved(String(newspaper.id));
  const comparing = isComparing(newspaper.id);
  // Get image URL - prefer API image, fallback to random
  const getImageUrl = () => {
    // First check if newspaper has an image from API
    if (newspaper.image) {
      return newspaper.image;
    }
    
    // Fallback to consistent random image based on newspaper id
    const hash = newspaper.id.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
  };

  // Check if this is likely the first card (for LCP optimization)
  const isFirstCard = newspaper.id === '1fd4d325-609a-4520-bbd1-3a5468118dbd' || 
                       newspaper.id === '48698ff9-3a67-49ed-b4bd-aebce9cfd0bc';

  // Get starting price - handle both array and single value
  const getStartingPrice = () => {
    if (Array.isArray(newspaper.starting_price)) {
      return newspaper.starting_price[0] || 0;
    }
    return newspaper.starting_price || 0;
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

  return (
    <div
      className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100 flex flex-col h-full cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onViewDetails(newspaper)}
    >
      {/* Image Section - Reduced from h-56 to h-44 */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
        {/* Real Image from API or Fallback */}
        <Image
          src={imageUrl}
          alt={newspaper.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={isFirstCard}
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

        {/* Hover Overlay - Smooth fade in */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Buttons Container - Slide up from bottom */}
              <motion.div
                className="flex gap-2.5"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ 
                  duration: 0.3,
                  ease: [0.4, 0, 0.2, 1] // Custom easing for smooth motion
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

      {/* Content Section - Reduced padding */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Title & Description - More compact */}
        <div className="mb-3">
          <h3 className="text-base font-semibold text-gray-900 mb-1 line-clamp-1">
            {newspaper.name}
          </h3>
          <p className="text-xs text-gray-600 line-clamp-2">
            {newspaper.description}
          </p>
        </div>

        {/* Stats Grid - 2x2 - More compact */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
          {/* Readership */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Readership</div>
            <div className="text-xs font-semibold text-gray-900">
              {newspaper.readership}
            </div>
          </div>

          {/* Circulation */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Circulation</div>
            <div className="text-xs font-semibold text-gray-900">
              {newspaper.circulation}
            </div>
          </div>

          {/* Language */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Language</div>
            <div className="text-xs font-semibold text-gray-900">
              {newspaper.language}
            </div>
          </div>

          {/* Format */}
          <div>
            <div className="text-[10px] text-gray-500 mb-0.5">Format</div>
            <div className="text-xs font-semibold text-gray-900">
              {newspaper.format}
            </div>
          </div>
        </div>

        {/* Spacer to push price and button to bottom */}
        <div className="flex-grow"></div>

        {/* Price and Button - Horizontal Layout - More compact */}
        <div className="flex items-center justify-between gap-3">
          {/* Price Section - Left */}
          <div className="flex-shrink-0">
            <div className="text-[10px] text-blue-600 mb-0.5">Starting from</div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-semibold text-gray-900">
                ₹{startingPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-[10px] text-gray-500">per insertion</div>
          </div>

          {/* View Details Button - Right - Smaller */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(newspaper);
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