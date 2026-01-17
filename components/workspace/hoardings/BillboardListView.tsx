import { motion } from 'framer-motion';
import { Eye, Edit, MoreVertical } from 'lucide-react';
import { Billboard, BILLBOARD_STATUS_CONFIG } from '@/types/billboard';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface BillboardListViewProps {
  billboards: Billboard[];
  onEdit?: (billboard: Billboard) => void;
  onView?: (billboard: Billboard) => void;
  onDelete?: (billboard: Billboard) => void;
}

export function BillboardListView({ billboards, onEdit, onView, onDelete }: BillboardListViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      {/* Table Header */}
      <div className="grid grid-cols-[minmax(200px,2fr)_minmax(150px,1.5fr)_minmax(120px,1fr)_minmax(100px,0.8fr)_minmax(100px,0.8fr)_minmax(130px,1fr)_minmax(130px,1fr)_minmax(100px,0.8fr)] gap-4 px-6 py-4 bg-muted/30 border-b border-border text-sm font-medium text-muted-foreground">
        <div>Billboard</div>
        <div>Location</div>
        <div>Specifications</div>
        <div>Status</div>
        <div>Occupancy</div>
        <div>Pricing</div>
        <div>Performance</div>
        <div>Actions</div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-border">
        {billboards.map((billboard, index) => {
          const statusConfig = BILLBOARD_STATUS_CONFIG[billboard.status];
          const occupancy = 75 + Math.floor(Math.random() * 20); // Demo random occupancy
          const orders = 20 + Math.floor(Math.random() * 15);
          const rating = (4.5 + Math.random() * 0.5).toFixed(1);

          return (
            <motion.div
              key={billboard.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="grid grid-cols-[minmax(200px,2fr)_minmax(150px,1.5fr)_minmax(120px,1fr)_minmax(100px,0.8fr)_minmax(100px,0.8fr)_minmax(130px,1fr)_minmax(130px,1fr)_minmax(100px,0.8fr)] gap-4 px-6 py-4 items-center hover:bg-muted/20 transition-colors"
            >
              {/* Billboard */}
              <div className="flex items-center gap-3">
                <div className="w-16 h-12 bg-billboard-placeholder rounded-lg flex-shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">{billboard.name}</p>
                  <p className="text-xs text-muted-foreground">#{billboard.code}</p>
                </div>
              </div>

              {/* Location */}
              <div className="min-w-0">
                <p className="font-medium text-foreground">{billboard.city}</p>
                <p className="text-sm text-muted-foreground truncate">{billboard.address}</p>
              </div>

              {/* Specifications */}
              <div>
                <p className="font-medium text-foreground">{billboard.size}</p>
                <span className="inline-block px-2 py-0.5 bg-muted text-xs font-medium text-muted-foreground rounded mt-1">
                  {billboard.litType}
                </span>
                <p className="text-xs text-muted-foreground mt-1">{billboard.viewsPerDay}</p>
              </div>

              {/* Status */}
              <div>
                <span className={cn(
                  "inline-block px-2.5 py-1 rounded-full text-xs font-medium",
                  statusConfig.bgClass,
                  statusConfig.textClass
                )}>
                  {statusConfig.label.toLowerCase()}
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  {billboard.status === 'available' ? 'Now' : billboard.status === 'booked' ? 'Dec 25, 2024' : 'Dec 15'}
                </p>
              </div>

              {/* Occupancy */}
              <div className="w-full">
                <p className="font-medium text-foreground mb-1">{occupancy}%</p>
                <Progress value={occupancy} className="h-1.5 w-16" />
              </div>

              {/* Pricing */}
              <div>
                <p className="font-bold text-foreground">₹{billboard.pricePerDay.toLocaleString()}/day</p>
                <p className="text-xs text-muted-foreground">
                  Monthly: <span className="text-foreground">₹{billboard.pricePerMonth.toLocaleString()}</span>
                </p>
              </div>

              {/* Performance */}
              <div className="text-sm">
                <p className="text-muted-foreground">Orders: <span className="text-foreground font-medium">{orders}</span></p>
                <p className="text-muted-foreground">Rating: <span className="text-foreground font-medium">{rating}/5</span></p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onView?.(billboard)}
                  className="p-2 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onEdit?.(billboard)}
                  className="p-2 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  className="p-2 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                  title="More Actions"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
