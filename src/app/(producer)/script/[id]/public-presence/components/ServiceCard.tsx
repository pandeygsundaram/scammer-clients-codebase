'use client';
import { motion } from 'framer-motion';
import { Star, Clock, Headphones, Building2, Globe } from 'lucide-react';
import { Service } from '../types/service';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface ServiceCardProps {
  service: Service;
  onViewDetails: (service: Service) => void;
}

export function ServiceCard({ service, onViewDetails }: ServiceCardProps) {
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(price);

  // Safely resolve image — null/empty string → show placeholder
  const imageSrc: string | null =
    service.image && typeof service.image === 'string' && service.image.trim() !== ''
      ? service.image
      : typeof service.image === 'object' && service.image !== null
      ? (service.image as any) // StaticImageData from local imports
      : null;

  return (
    <motion.div className="service-card" initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>

      {/* Image / Placeholder */}
      <div className="relative overflow-hidden aspect-[4/3] bg-gradient-to-br from-blue-50 to-indigo-100">
        {imageSrc ? (
          <Image src={imageSrc} alt={service.title} fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover" />
        ) : (
          /* Placeholder when API returns no image */
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <Globe className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-xs font-semibold text-blue-700 text-center line-clamp-2">
              {service.badge || service.title}
            </p>
            {(service as any)._platformName && (
              <p className="text-[10px] text-blue-500">
                {(service as any)._platformName}
              </p>
            )}
          </div>
        )}

        {/* Category badge overlay */}
        {service.badge && (
          <div className="absolute top-2 left-2">
            <span className="px-2 py-0.5 bg-white/90 backdrop-blur-sm text-blue-700 text-[10px] font-semibold rounded-full shadow-sm">
              {service.badge}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <h3 className="text-base font-semibold text-foreground line-clamp-1">
          {service.title}
        </h3>

        {/* Vendor and Rating */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
            <Building2 className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{service.vendor}</span>
          </div>
          {service.reviewCount > 0 && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="font-medium text-foreground">{service.rating}</span>
              <span className="text-muted-foreground">({service.reviewCount})</span>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {service.description || service.aboutService || 'Professional SEO service'}
        </p>

        {/* Delivery and Support */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{service.deliveryDays} Days Delivery</span>
          </div>
          {service.hasSupport && (
            <div className="flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5" />
              <span>24/7 Support</span>
            </div>
          )}
        </div>

        {/* Price and CTA */}
        <div className="flex items-end justify-between pt-2">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Starting at</p>
            <p className="price-display">{formatPrice(service.basePrice)}</p>
          </div>
          <Button onClick={() => onViewDetails(service)}
            className="flex-shrink-0 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-sm">
            View Details
          </Button>
        </div>
      </div>
    </motion.div>
  );
}