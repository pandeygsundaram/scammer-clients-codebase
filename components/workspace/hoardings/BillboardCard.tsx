

import { motion } from 'framer-motion';
import { MapPin, Calendar, Edit, Eye, Trash2, ExternalLink } from 'lucide-react';
import { Billboard, BILLBOARD_STATUS_CONFIG } from '@/types/billboard';
import { cn } from '@/lib/utils';

interface BillboardCardProps {
  billboard: Billboard;
  index: number;
  onEdit?: (billboard: Billboard) => void;
  onView?: (billboard: Billboard) => void;
  onDelete?: (billboard: Billboard) => void;
}

export function BillboardCard({ billboard, index, onEdit, onView, onDelete }: BillboardCardProps) {
  const statusConfig = BILLBOARD_STATUS_CONFIG[billboard.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Image Placeholder */}
      <div className="relative aspect-[16/10] bg-billboard-placeholder">
        {billboard.imageUrl ? (
          <img 
            src={billboard.imageUrl} 
            alt={billboard.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-secondary/50" />
          </div>
        )}
        
        {/* Status Badge & Code */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
            statusConfig.bgClass,
            statusConfig.textClass
          )}>
            <span className={cn("w-2 h-2 rounded-full", statusConfig.dotClass)} />
            {statusConfig.label}
            <ExternalLink className="w-3 h-3 ml-1" />
          </div>
          <span className="px-2.5 py-1 bg-foreground/90 text-card text-xs font-medium rounded-full">
            #{billboard.code}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title & Location */}
        <div className="mb-3">
          <div className="flex items-center gap-1.5 text-destructive mb-1">
            <MapPin className="w-4 h-4" />
            <h3 className="font-semibold text-foreground truncate">{billboard.name}</h3>
          </div>
          <p className="text-sm text-muted-foreground truncate">{billboard.address}</p>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
          <div>
            <span className="text-muted-foreground">Size: </span>
            <span className="font-medium text-foreground">{billboard.size}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Type: </span>
            <span className="font-medium text-foreground">{billboard.type}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Height: </span>
            <span className="font-medium text-foreground">{billboard.heightFromGround} ft</span>
          </div>
          <div>
            <span className="text-muted-foreground">Views: </span>
            <span className="font-medium text-foreground">{billboard.viewsPerDay}</span>
          </div>
        </div>

        {/* Pricing */}
        <div className="mb-4">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-foreground">₹{billboard.pricePerDay.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">/day</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-muted-foreground">
              Monthly: ₹{billboard.pricePerMonth.toLocaleString()}
            </span>
            {billboard.discount > 0 && (
              <span className="text-xs font-medium text-status-available">
                {billboard.discount}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit?.(billboard)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => onView?.(billboard)}
            className="p-2 border border-border rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete?.(billboard)}
            className="p-2 border border-destructive/30 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Created Date */}
        <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-border text-xs text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" />
          <span>CREATED: {billboard.createdAt}</span>
        </div>
      </div>
    </motion.div>
  );
}
