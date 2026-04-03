// components/hoarding/HoardingCard.tsx

'use client';

import { motion } from 'framer-motion';
import { MapPin, Eye, Zap, Star, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { ProducerHoardingUI } from '@/types/hoarding-producer';

interface HoardingCardProps {
  hoarding: ProducerHoardingUI;
  onClick: () => void;
}

function formatImpressions(num: number): string {
  if (!num || num === 0) return '—';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace('.0', '')}M/day`;
  if (num >= 1_000) return `${Math.round(num / 1_000)}K/day`;
  return `${num}/day`;
}

export function HoardingCard({ hoarding, onClick }: HoardingCardProps) {
  const imageSrc =
    typeof hoarding.image === 'string' ? hoarding.image : hoarding.image?.src || '';
  const hasImage = !!imageSrc;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-xl overflow-hidden border border-zinc-200 shadow-sm hover:shadow-lg hover:border-zinc-300 transition-all cursor-pointer group"
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
        {hasImage ? (
          <Image
            src={imageSrc}
            alt={hoarding.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200">
            <Eye className="w-10 h-10 text-zinc-300" />
          </div>
        )}

        {/* Top-left badge */}
        <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#4880FF] text-white text-[11px] font-semibold rounded-md shadow-sm z-10">
          AR View
        </span>

        {/* Traffic badge */}
        {hoarding.trafficDensity === 'high' && (
          <span className="absolute top-3 right-3 px-2 py-1 bg-amber-500/90 text-white text-[10px] font-bold rounded-md z-10 flex items-center gap-1 shadow-sm">
            <Zap className="w-3 h-3" /> High Traffic
          </span>
        )}

        {/* Gradient overlay at bottom */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Status + Company Avatar row */}
        <div className="flex items-center justify-between mb-2">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full ${
            hoarding.available
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${hoarding.available ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {hoarding.status}
          </span>
          {hoarding.companyImage && (
            <div className="w-6 h-6 rounded-full overflow-hidden border border-zinc-200 shadow-sm">
              <Image src={hoarding.companyImage} alt={hoarding.company} width={24} height={24} className="object-cover" />
            </div>
          )}
        </div>

        {/* Type / Lit */}
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-1.5">
          <span className="font-medium">{hoarding.areaType || 'Hoarding'}</span>
          {hoarding.litType && hoarding.litType !== '—' && (
            <>
              <span className="text-zinc-300">•</span>
              <span>{hoarding.litType}</span>
            </>
          )}
        </div>

        {/* Name */}
        <h3 className="text-sm font-bold text-zinc-900 leading-snug mb-1 line-clamp-1">
          {hoarding.name}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-3">
          <MapPin className="w-3 h-3 flex-shrink-0 text-zinc-400" />
          <span className="line-clamp-1">{hoarding.location || `${hoarding.city}, ${hoarding.state}`}</span>
        </div>

        {/* Company */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded bg-gradient-to-br from-[#4880FF] to-[#3060CC] flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0">
            {hoarding.companyShort}
          </div>
          <span className="text-xs text-zinc-700 font-medium line-clamp-1 flex-1">{hoarding.company}</span>
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded border border-emerald-200 flex-shrink-0">
            <ShieldCheck className="w-2.5 h-2.5" />
            Verified
          </span>
        </div>

        {/* Size & Impressions */}
        <div className="flex gap-2 mb-4">
          <div className="flex-1 bg-zinc-50 border border-zinc-100 rounded-lg px-3 py-2">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">Size</p>
            <p className="text-xs font-bold text-zinc-800 mt-0.5">{hoarding.size || '—'}</p>
          </div>
          <div className="flex-1 bg-zinc-50 border border-zinc-100 rounded-lg px-3 py-2">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">Impressions</p>
            <p className="text-xs font-bold text-zinc-800 mt-0.5">{hoarding.impressions || '—'}</p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-zinc-100 pt-3">
          {/* Price & CTA */}
          <div className="flex items-center justify-between">
            <div>
              {hoarding.price > 0 ? (
                <>
                  <span className="text-lg font-bold text-zinc-900">
                    ₹{hoarding.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-zinc-400 font-medium ml-0.5">/day</span>
                </>
              ) : (
                <span className="text-xs text-zinc-500 font-medium">Price on request</span>
              )}
            </div>
            <button className="px-4 py-2 bg-[#4880FF] text-white rounded-lg text-xs font-semibold hover:bg-[#3a6be0] transition-colors shadow-sm active:scale-[0.97]">
              View Details
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
