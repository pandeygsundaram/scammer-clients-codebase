'use client';

import { ProducerHoardingUI } from '@/types/hoarding-producer';
import { HoardingCard } from './HoardingCard';
import Image from 'next/image';
import { MapPin, Star } from 'lucide-react';

interface Props {
  hoardings: ProducerHoardingUI[];
  viewMode: 'grid' | 'list';
  sidebarExpanded: boolean;
  onSelect: (h: ProducerHoardingUI) => void;
}

/* =====================================================
   LIST ROW — FIGMA STYLE (HORIZONTAL CARD)
===================================================== */

function HoardingListRow({
  h,
  onClick,
}: {
  h: ProducerHoardingUI;
  onClick: () => void;
}) {
  // 🔥 SAFE IMAGE FIX (prevents Next.js error)
  const imageSrc =
    typeof h.image === 'string'
      ? h.image
      : h.image?.src || '';

  const hasImage = imageSrc && imageSrc.trim() !== '';

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden cursor-pointer"
    >
      <div className="flex gap-6 p-4 items-center">

        {/* LEFT IMAGE */}
        <div className="relative w-56 h-32 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-100">
          {hasImage ? (
            <Image src={imageSrc} alt={h.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400">
              No Image
            </div>
          )}

          {/* badges */}
          <div className="absolute top-2 left-2 flex gap-2">
            <span className="px-2 py-1 text-xs bg-blue-900 text-white rounded">
              {h.type}
            </span>
            <span className="px-2 py-1 text-xs bg-purple-600 text-white rounded">
              {h.litType || '—'}
            </span>
          </div>
        </div>

        {/* CENTER INFO */}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-zinc-900 mb-1">
            {h.name}
          </h3>

          <div className="flex items-center gap-1 text-sm text-zinc-500 mb-3">
            <MapPin className="w-4 h-4" />
            {h.location}
          </div>

          <div className="grid grid-cols-4 gap-6 text-sm">
            <div>
              <p className="text-zinc-400 text-xs">Size</p>
              <p className="font-medium">{h.size || '—'}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-xs">Impressions</p>
              <p className="font-medium">{h.impressions || '—'}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-xs">Traffic</p>
              <p className="font-medium">{h.trafficDensity || '—'}</p>
            </div>

            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>4.5</span>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <span
              className={`px-3 py-1 text-xs rounded-full ${
                h.available
                  ? 'bg-green-100 text-green-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {h.status}
            </span>

            {h.available && (
              <span className="text-purple-600 text-sm font-medium">
                AR View Available
              </span>
            )}
          </div>
        </div>

        {/* RIGHT PRICE PANEL */}
        <div className="flex flex-col items-end justify-between min-w-[240px]">
          <div className="text-right">
            <p className="text-xl font-bold text-[#4880FF]">
              ₹{h.price?.toLocaleString('en-IN') || '—'}/day
            </p>

            <p className="text-sm text-zinc-600">
              30 days: ₹
              {h.priceDetails?.grandTotal?.toLocaleString('en-IN') || '—'}
            </p>

            <p className="text-xs text-zinc-400">all inclusive</p>
          </div>

          <div className="flex gap-3 mt-4">
            <button className="px-4 py-2 rounded-xl border border-[#4880FF] text-[#4880FF] hover:bg-[#4880FF]/5">
              View Details
            </button>

            <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-blue-600 text-white">
              Book Now
            </button>

            <button className="px-4 py-2 rounded-xl bg-green-600 text-white">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   MAIN GRID VIEW COMPONENT
===================================================== */

export function HoardingGridView({
  hoardings,
  viewMode,
  sidebarExpanded,
  onSelect,
}: Props) {

  /* ---------- LIST VIEW ---------- */
  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {hoardings.map((h) => (
          <HoardingListRow
            key={h.id}
            h={h}
            onClick={() => onSelect(h)}
          />
        ))}
      </div>
    );
  }

  /* ---------- GRID VIEW ---------- */

  const grouped = hoardings.reduce((acc, h) => {
    const key = h.mediaTypeName || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(h);
    return acc;
  }, {} as Record<string, ProducerHoardingUI[]>);

  return (
    <>
      {Object.entries(grouped).map(([type, items]) => (
        <div key={type} className="mb-8">
          <h3 className="text-base font-bold text-zinc-900 mb-4">{type}</h3>

          <div
            className={`grid gap-4 ${
              sidebarExpanded
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'
            }`}
          >
            {items.map((h) => (
              <HoardingCard
                key={h.id}
                hoarding={h}
                onClick={() => onSelect(h)}
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
