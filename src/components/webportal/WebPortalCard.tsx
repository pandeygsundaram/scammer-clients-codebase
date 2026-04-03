// components/webportal/WebPortalCard.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Globe, ImageIcon } from 'lucide-react';
import Image from 'next/image';
import type { WebPortal } from '@/lib/api/webportals';

interface WebPortalCardProps {
  portal: WebPortal;
  onViewDetails: (portal: WebPortal) => void;
  variant?: 'display_ad' | 'sponsored_article';
}

const variantStyles = {
  display_ad: {
    gradient: 'from-purple-50 to-pink-50',
    badgeColor: 'text-purple-600 border-purple-100',
    buttonColor: 'bg-purple-600 hover:bg-purple-700',
    label: 'Display',
  },
  sponsored_article: {
    gradient: 'from-blue-50 to-indigo-50',
    badgeColor: 'text-blue-600 border-blue-100',
    buttonColor: 'bg-blue-600 hover:bg-blue-700',
    label: 'Article',
  },
};

export function WebPortalCard({ portal, onViewDetails, variant = 'display_ad' }: WebPortalCardProps) {
  const [imageError, setImageError] = useState(false);
  const styles = variantStyles[variant];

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
      <div className={`relative h-48 bg-gradient-to-br ${styles.gradient} overflow-hidden`}>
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
            <ImageIcon className="w-12 h-12 text-gray-300" />
            <div className="text-gray-400 text-sm font-medium">{styles.label}</div>
          </div>
        )}
        
        <div className="absolute top-3 right-3">
          <span className={`px-3 py-1 bg-white/90 backdrop-blur-sm ${styles.badgeColor} text-xs font-semibold rounded-full border`}>
            {styles.label}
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
            <div className="flex items-center gap-1" suppressHydrationWarning>
              <Eye className="w-3.5 h-3.5" />
              {estViews.toLocaleString('en-IN')} Views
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
            <div className="text-sm font-bold text-gray-900 dark:text-foreground" suppressHydrationWarning>
              {estViews.toLocaleString('en-IN')}
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-2.5 text-center">
            <div className="text-xs text-gray-600 mb-1 flex items-center justify-center gap-0.5">
              <Globe className="w-3 h-3" />
              Lang
            </div>
            <div className="text-xs font-bold text-gray-900 line-clamp-1" suppressHydrationWarning>
              {allLanguages}
            </div>
          </div>
        </div>

        {/* View Details Button */}
        <button
          onClick={() => onViewDetails(portal)}
          className={`w-full py-2.5 ${styles.buttonColor} text-white text-sm font-semibold rounded-lg transition-colors`}
        >
          View details
        </button>
      </div>
    </motion.div>
  );
}
