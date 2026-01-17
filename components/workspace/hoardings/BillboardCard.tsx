// components/workspace/hoardings/BillboardCard.tsx

import { motion } from 'framer-motion';
import { MapPin, Star, Edit, Trash2, Eye, MoreVertical } from 'lucide-react';
import { Billboard, BILLBOARD_STATUS_CONFIG } from '@/types/billboard';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface BillboardCardProps {
  billboard: Billboard;
  index: number;
  onEdit?: (billboard: Billboard) => void;
  onView?: (billboard: Billboard) => void;
  onDelete?: (billboard: Billboard) => void;
}

export function BillboardCard({ billboard, index, onEdit, onView, onDelete }: BillboardCardProps) {
  const [showActions, setShowActions] = useState(false);
  const statusConfig = BILLBOARD_STATUS_CONFIG[billboard.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow relative group"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-muted">
        <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted/50" />
        
        {/* Status Badge */}
        <span className={cn(
          "absolute top-3 left-3 px-2.5 py-1 text-xs font-medium rounded z-10",
          statusConfig.bgClass,
          statusConfig.textClass
        )}>
          {statusConfig.label}
        </span>

        {/* Actions Menu */}
        <div className="absolute top-3 right-3 z-10">
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-2 bg-card/90 backdrop-blur-sm rounded-lg hover:bg-card transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          
          {showActions && (
            <div className="absolute right-0 mt-2 w-40 bg-card border border-border rounded-lg shadow-lg py-1">
              <button
                onClick={() => {
                  onView?.(billboard);
                  setShowActions(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
              <button
                onClick={() => {
                  onEdit?.(billboard);
                  setShowActions(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => {
                  onDelete?.(billboard);
                  setShowActions(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-secondary transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Code & Rating */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">#{billboard.code}</span>
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-warning text-warning" />
            <span className="text-sm font-medium">4.8</span>
          </div>
        </div>

        {/* Name */}
        <h3 className="font-bold text-foreground mb-1 line-clamp-1">{billboard.name}</h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="line-clamp-1">{billboard.address}, {billboard.city}</span>
        </div>

        {/* Size & Type */}
        <div className="flex gap-4 mb-4">
          <div className="flex-1 bg-muted rounded-lg px-3 py-2">
            <p className="text-[10px] text-muted-foreground">Size</p>
            <p className="text-sm font-semibold text-foreground">{billboard.size}</p>
          </div>
          <div className="flex-1 bg-muted rounded-lg px-3 py-2">
            <p className="text-[10px] text-muted-foreground">Type</p>
            <p className="text-sm font-semibold text-foreground">{billboard.litType}</p>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-primary">₹{billboard.pricePerDay.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">/day</span>
          </div>
          <button
            onClick={() => onView?.(billboard)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            View
          </button>
        </div>
      </div>
    </motion.div>
  );
}