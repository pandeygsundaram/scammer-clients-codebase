// components/workspace/hoardings/BillboardCard.tsx
// Figma-matched billboard card for inventory grid view

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, Eye, Calendar, MapPin } from 'lucide-react';
import { Billboard, BILLBOARD_STATUS_CONFIG } from '@/types/billboard';
import { cn } from '@/lib/utils';

interface BillboardCardProps {
  billboard: Billboard;
  index: number;
  onEdit?: (billboard: Billboard) => void;
  onView?: (billboard: Billboard) => void;
  onDelete?: (billboard: Billboard) => void;
  onStatusChange?: (billboard: Billboard, newStatus: string) => void;
}

export function BillboardCard({ billboard, index, onEdit, onView, onDelete, onStatusChange }: BillboardCardProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
    };
    if (statusOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [statusOpen]);

  const statusStyles: Record<string, { bg: string; text: string; label: string; dot: string }> = {
    available:   { bg: 'bg-green-500',  text: 'text-white', label: '🟢 Available',  dot: 'bg-green-500' },
    booked:      { bg: 'bg-blue-500',   text: 'text-white', label: '🔴 Booked',     dot: 'bg-blue-500' },
    maintenance: { bg: 'bg-amber-500',  text: 'text-white', label: '🟡 Maint.',     dot: 'bg-amber-500' },
  };

  const st = statusStyles[billboard.status] || statusStyles.available;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow group text-sm"
    >
      {/* ── Image Section ── */}
      <div className="relative aspect-video bg-slate-200 overflow-hidden">
        {billboard.imageUrl ? (
          <img
            src={billboard.imageUrl}
            alt={billboard.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-slate-300/60 flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-5 h-5 text-slate-400" />
              </div>
              <p className="text-xs text-slate-400 font-medium">No Image</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Card Content ── */}
      <div className="p-3">
        {/* Status Badge + Billboard ID */}
        <div className="flex items-center justify-between mb-3">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setStatusOpen(!statusOpen)}
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium h-6 transition-opacity hover:opacity-90',
                st.bg, st.text
              )}
            >
              {st.label}
              <Edit className="w-3 h-3 ml-1 opacity-70" />
            </button>

            {statusOpen && (
              <div className="absolute left-0 top-full mt-1 w-36 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-20">
                {[
                  { value: 'available',   dot: 'bg-green-500', label: 'Available' },
                  { value: 'booked',      dot: 'bg-blue-500',  label: 'Booked' },
                  { value: 'maintenance', dot: 'bg-amber-500', label: 'Maintenance' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      onStatusChange?.(billboard, opt.value);
                      setStatusOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#0F172A] hover:bg-slate-50 transition-colors"
                  >
                    <span className={cn('w-2 h-2 rounded-full', opt.dot)} />
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="bg-[#0F172A] text-white font-mono text-xs h-6 px-2 rounded inline-flex items-center">
            #{billboard.code}
          </span>
        </div>

        {/* Name */}
        <h3 className="font-medium text-[#0F172A] text-base mb-1 truncate">
          📍 {billboard.name}
        </h3>

        {/* Location */}
        <p className="text-sm text-slate-600 mb-3 truncate">
          {billboard.address ? `${billboard.address}${billboard.city ? `, ${billboard.city}` : ''}` : billboard.city || billboard.location || '—'}
        </p>

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 mb-3 text-xs">
          <div>
            <span className="text-slate-500">Size:</span>
            <span className="ml-1 font-medium text-[#0F172A]">{billboard.size || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Total Area:</span>
            <span className="ml-1 font-medium text-[#0F172A]">{billboard.totalArea ? `${billboard.totalArea} sq ft` : '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Area Type:</span>
            <span className="ml-1 font-medium text-[#0F172A]">{billboard.type || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Location:</span>
            <span className="ml-1 font-medium text-[#0F172A]">{billboard.city || '—'}</span>
          </div>
        </div>

        {/* Pricing Box */}
        <div className="bg-slate-50 rounded-lg p-2.5 mb-3">
          <div className="flex items-baseline gap-1" suppressHydrationWarning>
            <span className="text-lg font-bold text-[#0F172A]">
              ₹{billboard.pricePerDay > 0 ? billboard.pricePerDay.toLocaleString('en-IN') : '—'}
            </span>
            <span className="text-xs text-slate-600">/day</span>
          </div>
          <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5" suppressHydrationWarning>
            Monthly: ₹{billboard.pricePerMonth > 0 ? billboard.pricePerMonth.toLocaleString('en-IN') : '—'}
            {billboard.discount > 0 && (
              <span className="text-emerald-600 font-medium text-[10px] bg-emerald-50 px-1.5 py-0.5 rounded">
                {billboard.discount}% OFF
              </span>
            )}
          </div>
          {billboard.gstRate > 0 && (
            <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>GST: {billboard.gstRate}%</span>
              {billboard.grandTotal > 0 && (
                <span className="font-medium text-[#0F172A]" suppressHydrationWarning>
                  Total: ₹{billboard.grandTotal.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => onEdit?.(billboard)}
            className="flex-1 h-9 inline-flex items-center justify-center gap-2 text-xs font-medium text-[#0F172A] border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            onClick={() => onView?.(billboard)}
            className="w-9 h-9 inline-flex items-center justify-center border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete?.(billboard)}
            className="w-9 h-9 inline-flex items-center justify-center border border-slate-200 rounded-lg text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Created Date Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center text-[10px] text-slate-500 font-medium uppercase tracking-wide">
          <Calendar className="w-3 h-3 mr-2 text-slate-400" />
          CREATED: {billboard.createdAt || 'N/A'}
        </div>
      </div>
    </motion.div>
  );
}
