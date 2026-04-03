'use client';

import { useState } from 'react';
import { Eye, Globe, ArrowRight } from 'lucide-react';
import { IoSettingsOutline } from "react-icons/io5";
import Image from 'next/image';
import type { WebPortal } from '@/lib/api/webportals';

interface DisplayAdCardProps {
  portal: WebPortal;
  onViewDetails: (portal: WebPortal) => void;
  viewMode?: 'grid' | 'list';
}

export function DisplayAdCard({ portal, onViewDetails, viewMode = 'grid' }: DisplayAdCardProps) {
  const [imageError, setImageError] = useState(false);

  if (!portal) return null;
  
  const allLanguages = portal.languages?.map(lang => lang.name).join(', ') || 'Not specified';
  const estViews = portal.est_view ? parseInt(portal.est_view) : 0;

  // LIST VIEW
  if (viewMode === 'list') {
    return (
      <div
        className="bg-white dark:bg-card rounded-lg overflow-hidden border border-gray-200 dark:border-border hover:shadow-md transition-all duration-200 cursor-pointer"
        onClick={() => onViewDetails(portal)}
      >
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr_220px] gap-5 p-5 items-center">
          {/* Image - Left Side */}
          <div className="relative w-full h-[120px] flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-blue-50 to-pink-50">
            {portal.image && !imageError ? (
              <Image
                src={portal.image}
                alt={portal.name}
                fill
                className="object-cover"
                sizes="240px"
                unoptimized
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <IoSettingsOutline className="w-8 h-8 text-gray-300" />
                <div className="text-gray-400 text-xs font-medium">Display Ad</div>
              </div>
            )}
          </div>

          {/* Content - Middle Section */}
          <div className="flex flex-col justify-center min-w-0">
            <h3 className="text-xl font-bold text-gray-900 dark:text-foreground mb-0.5">
              {portal.name}
            </h3>
            
            <p className="text-xs text-gray-600 dark:text-muted-foreground mb-3">
              Display Ad Package • {allLanguages}
            </p>

            {/* Stats Grid - 4 columns inline */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Impact
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {portal.impact || 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Est. Views
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground" suppressHydrationWarning>
                  {estViews.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Languages
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground line-clamp-1">
                  {allLanguages.split(',')[0]}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Type
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  Display
                </div>
              </div>
            </div>
          </div>

          {/* Action Button - Right Side */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-3 mt-auto">
            <div className="flex-shrink-0">
              <div className="text-[10px] text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wide">
                Starting from
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-semibold text-gray-900 dark:text-foreground">
                  Custom Pricing
                </span>
              </div>
              <div className="text-[10px] text-gray-500 dark:text-muted-foreground">
                per campaign
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(portal);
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

  // GRID VIEW
  return (
    <div
      className="bg-white dark:bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100 dark:border-border flex flex-col h-full cursor-pointer"
      onClick={() => onViewDetails(portal)}
    >
      {/* Image Section */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-blue-50 to-pink-50 flex-shrink-0">
        {portal.image && !imageError ? (
          <Image
            src={portal.image}
            alt={portal.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <IoSettingsOutline className="w-12 h-12 text-gray-300" />
            <div className="text-gray-400 text-sm font-medium">Display Ad</div>
          </div>
        )}

        {/* Feature Badge - Top Right */}
        <div className="absolute top-2 right-2 z-10">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium shadow-lg bg-blue-500 text-white">
            Display
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title & Description */}
        <div className="mb-3">
          <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-1 line-clamp-1">
            {portal.name}
          </h3>
          <p className="text-xs text-gray-600 dark:text-muted-foreground line-clamp-2">
            Display ad package with {allLanguages} support
          </p>
        </div>

        {/* Stats Grid - 2x2 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-4">
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Impact
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground">
              {portal.impact || 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Est. Views
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground" suppressHydrationWarning>
              {estViews.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Languages
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground line-clamp-1">
              {allLanguages}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground mb-0.5 uppercase tracking-wide">
              Type
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-foreground">
              Display
            </div>
          </div>
        </div>

        {/* Price and Button - Horizontal Layout */}
        <div className="flex items-center justify-between gap-3 mt-auto">
          <div className="flex-shrink-0">
            <div className="text-[10px] text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wide">
              Starting from
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-semibold text-gray-900 dark:text-foreground">
                Custom
              </span>
            </div>
            <div className="text-[10px] text-gray-500 dark:text-muted-foreground">
              per campaign
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(portal);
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
