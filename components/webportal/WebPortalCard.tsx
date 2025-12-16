// components/webportal/WebPortalCard.tsx
'use client';

import { motion } from 'framer-motion';
import { MapPin, Star, Users, Eye } from 'lucide-react';
import Image from 'next/image';

export interface WebPortal {
  id: string;
  name: string;
  type: 'News' | 'Entertainment' | 'Sports';
  location: string;
  rating: number;
  viewers: string;
  description: string;
  language: string;
  demographics: string;
  image: string;
  featured?: boolean;
  impact: string;
  duration: string;
}

interface WebPortalCardProps {
  portal: WebPortal;
  onViewDetails: (portal: WebPortal) => void;
}

export function WebPortalCard({ portal, onViewDetails }: WebPortalCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
    >
      {/* Image with badge */}
      <div className="relative h-44 bg-gray-100">
        <Image
          src={portal.image}
          alt={portal.name}
          fill
          className="object-cover"
        />
        {portal.featured && (
          <div className="absolute top-3 right-3 px-2 py-1 bg-emerald-500 text-white text-xs font-semibold rounded flex items-center gap-1">
            ✓ Featured
          </div>
        )}
        <div className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-semibold rounded">
          {portal.type}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title and location */}
        <div className="mb-3">
          <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-1">{portal.name}</h3>
          <div className="flex items-center gap-3 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{portal.location}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{portal.rating}</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="px-3 py-2 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-1.5 text-gray-600 mb-0.5">
              <Users className="w-3.5 h-3.5" />
              <span className="text-[10px] font-medium">Viewers</span>
            </div>
            <div className="text-xs font-bold text-gray-900">{portal.viewers}</div>
          </div>
          <div className="px-3 py-2 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-1.5 text-gray-600 mb-0.5">
              <Eye className="w-3.5 h-3.5" />
              <span className="text-[10px] font-medium">Impact</span>
            </div>
            <div className="text-xs font-bold text-gray-900">{portal.impact}</div>
          </div>
          <div className="px-3 py-2 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-1.5 text-gray-600 mb-0.5">
              <span className="text-[10px] font-medium">📝</span>
              <span className="text-[10px] font-medium">Language</span>
            </div>
            <div className="text-xs font-bold text-gray-900">{portal.language}</div>
          </div>
          <div className="px-3 py-2 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-1.5 text-gray-600 mb-0.5">
              <span className="text-[10px] font-medium">⏱️</span>
              <span className="text-[10px] font-medium">Duration</span>
            </div>
            <div className="text-xs font-bold text-gray-900">{portal.duration}</div>
          </div>
        </div>

        {/* View Details Button */}
        <button
          onClick={() => onViewDetails(portal)}
          className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          View details
        </button>
      </div>
    </motion.div>
  );
}