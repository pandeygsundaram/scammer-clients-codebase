// app/auditions/components/AuditionGrid.tsx
'use client';

import { useAuditions } from '../lib/hooks/useAuditions';
import { AuditionCard } from './AuditionCard';
import { motion, AnimatePresence } from 'framer-motion';

interface AuditionGridProps {
  onViewAudition?: (id: string) => void;
}

export function AuditionGrid({ onViewAudition }: AuditionGridProps) {
  const { auditions, loading, error, selectedIds, toggleSelectAudition } =
    useAuditions();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-200 animate-pulse rounded-lg h-96"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error: {error}</p>
      </div>
    );
  }

  if (auditions.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-600">No auditions found</p>
      </div>
    );
  }

  return (
    <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <AnimatePresence>
        {auditions.map((audition) => (
          <AuditionCard
            key={audition.id}
            audition={audition}
            onView={onViewAudition}
            isSelected={selectedIds.includes(audition.id)}
            onSelect={toggleSelectAudition}
            onManagePipeline={() => console.log("Pipeline:", audition.id)}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}