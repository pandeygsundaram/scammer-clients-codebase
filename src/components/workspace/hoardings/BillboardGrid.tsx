// components/workspace/hoardings/BillboardGrid.tsx
// Figma-matched grid layout — 4 columns on xl

import { motion } from 'framer-motion';
import { Billboard } from '@/types/billboard';
import { BillboardCard } from './BillboardCard';
import { BillboardListView } from './BillboardListView';
import { MapPin } from 'lucide-react';

interface BillboardGridProps {
  billboards: Billboard[];
  viewMode: 'grid' | 'list';
  onEdit?: (billboard: Billboard) => void;
  onView?: (billboard: Billboard) => void;
  onDelete?: (billboard: Billboard) => void;
  onStatusChange?: (billboard: Billboard, newStatus: string) => void;
}

export function BillboardGrid({ billboards, viewMode, onEdit, onView, onDelete, onStatusChange }: BillboardGridProps) {
  if (billboards.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white border border-slate-200 rounded-xl p-16 text-center"
      >
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-7 h-7 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-[#0F172A] mb-1">No billboards found</h3>
        <p className="text-sm text-slate-500">Try adjusting your filters or create a new billboard.</p>
      </motion.div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="overflow-x-auto">
        <BillboardListView
          billboards={billboards}
          onEdit={onEdit}
          onView={onView}
          onDelete={onDelete}
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
    >
      {billboards.map((billboard, index) => (
        <BillboardCard
          key={billboard.id}
          billboard={billboard}
          index={index}
          onEdit={onEdit}
          onView={onView}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </motion.div>
  );
}
