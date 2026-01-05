// components/webportal/DisplayAdCard.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Globe } from 'lucide-react';
import { IoSettingsOutline } from "react-icons/io5";
import Image from 'next/image';
import type { WebPortal } from '@/lib/api/webportals';

interface DisplayAdCardProps {
  portal: WebPortal;
  onViewDetails: (portal: WebPortal) => void;
}

export function DisplayAdCard({ portal, onViewDetails }: DisplayAdCardProps) {
  const [imageError, setImageError] = useState(false);

  // Null safety checks
  if (!portal) return null;
  
  // Get all language names with null safety
  const allLanguages = portal.languages?.map(lang => lang.name).join(', ') || 'Not specified';
  
  // Safe parsing of est_view with fallback
  const estViews = portal.est_view ? parseInt(portal.est_view) : 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100"
    >
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden">
        {portal.image && !imageError ? (
          <Image
            src={portal.image}
            alt={portal.name || 'Web Portal'}
            fill
            unoptimized // CRITICAL: Bypass Next.js image optimization for S3 URLs
            className="object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <IoSettingsOutline className="w-12 h-12 text-gray-300" />
            <div className="text-gray-400 text-sm font-medium">Display Ad</div>
          </div>
        )}
        
        <div className="absolute top-3 right-3">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-purple-600 text-xs font-semibold rounded-full border border-purple-100">
            Display
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <div className="mb-4">
          <h3 className="text-base font-bold text-gray-900 mb-2 line-clamp-1">
            {portal.name}
          </h3>
          
          <div className="flex items-center gap-3 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {estViews.toLocaleString()} Views
            </div>
            <div className="flex items-center gap-1">
              Impact: {portal.impact || 'N/A'}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <div className="text-xs text-gray-600 mb-1">📊 Impact</div>
            <div className="text-sm font-bold text-gray-900">{portal.impact || 'N/A'}</div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <div className="text-xs text-gray-600 mb-1">👁️ Views</div>
            <div className="text-xs font-bold text-gray-900">
              {estViews.toLocaleString()}
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <div className="text-xs text-gray-600 mb-1 flex items-center justify-center gap-0.5">
              <Globe className="w-3 h-3" />
              Lang
            </div>
            <div className="text-xs font-bold text-gray-900 line-clamp-1">
              {allLanguages}
            </div>
          </div>
        </div>

        {/* View Details Button */}
        <button
          onClick={() => onViewDetails(portal)}
          className="w-full py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 transition-colors"
        >
          View details
        </button>
      </div>
    </motion.div>
  );
}