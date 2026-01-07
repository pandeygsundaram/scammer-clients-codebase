import { motion } from 'framer-motion';
import { Billboard } from '@/types/billboard';
import { BillboardCard } from './BillboardCard';
import { BillboardListView } from './BillboardListView';

interface BillboardGridProps {
  billboards: Billboard[];
  viewMode: 'grid' | 'list';
  onEdit?: (billboard: Billboard) => void;
  onView?: (billboard: Billboard) => void;
  onDelete?: (billboard: Billboard) => void;
}

export function BillboardGrid({ billboards, viewMode, onEdit, onView, onDelete }: BillboardGridProps) {
  if (billboards.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-card border border-border rounded-lg p-12 text-center"
      >
        <p className="text-muted-foreground">No billboards found matching your criteria.</p>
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
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      {billboards.map((billboard, index) => (
        <BillboardCard
          key={billboard.id}
          billboard={billboard}
          index={index}
          onEdit={onEdit}
          onView={onView}
          onDelete={onDelete}
        />
      ))}
    </motion.div>
  );
}
