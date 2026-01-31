import { motion } from 'framer-motion';
import { Star, MapPin } from 'lucide-react';
import Image from 'next/image';
import { Hoarding } from '@/types';

interface HoardingCardProps {
  hoarding: Hoarding;
  onClick: () => void;
}

export function HoardingCard({ hoarding, onClick }: HoardingCardProps) {
  // Handle both string URLs and StaticImageData
  const imageSrc = typeof hoarding.image === 'string' 
    ? hoarding.image 
    : hoarding.image.src;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-card rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative aspect-[4/3]">
        <Image
          src={imageSrc}
          alt={hoarding.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-primary-foreground text-xs font-medium rounded z-10">
          AR View
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Status & Rating */}
        <div className="flex items-center justify-between mb-2">
          <span className="px-2 py-0.5 bg-success-light text-success text-xs font-medium rounded border border-success/20">
            • Available
          </span>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-warning text-warning" />
            <span className="text-sm font-medium text-foreground">{hoarding.rating}</span>
          </div>
        </div>

        {/* Type */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <span>{hoarding.type}</span>
          <span>•</span>
          <span>{hoarding.litType}</span>
          {hoarding.directOwner && (
            <>
              <span>•</span>
              <span className="text-success font-medium">Direct Owner</span>
            </>
          )}
        </div>

        {/* Name */}
        <h3 className="font-bold text-foreground mb-1 line-clamp-1">{hoarding.name}</h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
          <MapPin className="w-3.5 h-3.5" />
          <span className="line-clamp-1">{hoarding.location}</span>
        </div>

        {/* Company */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded bg-gradient-to-br from-primary/60 to-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold">
            {hoarding.companyShort}
          </div>
          <span className="text-sm text-foreground">{hoarding.company}</span>
          {hoarding.verified && (
            <span className="px-1.5 py-0.5 bg-success-light text-success text-[10px] font-medium rounded border border-success/20">
              Verified
            </span>
          )}
        </div>

        {/* Size & Impressions */}
        <div className="flex gap-4 mb-4">
          <div className="flex-1 bg-muted rounded-lg px-3 py-2">
            <p className="text-[10px] text-muted-foreground">Size</p>
            <p className="text-sm font-semibold text-foreground">{hoarding.size}</p>
          </div>
          <div className="flex-1 bg-muted rounded-lg px-3 py-2">
            <p className="text-[10px] text-muted-foreground">Impressions</p>
            <p className="text-sm font-semibold text-foreground">{hoarding.impressions}</p>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-primary">₹{hoarding.price.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">/day</span>
          </div>
          <button className="w-full sm:w-auto flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm">
          {/* className="w-full sm:w-auto flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm" */}
            View Details
          </button>
        </div>
      </div>
    </motion.div>
  );
}