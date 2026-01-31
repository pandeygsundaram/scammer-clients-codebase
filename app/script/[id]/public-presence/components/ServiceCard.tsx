'use client';
import { motion } from 'framer-motion';
import { Star, Clock, Headphones, Building2 } from 'lucide-react';
import { Service } from '../types/service';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface ServiceCardProps {
  service: Service;
  onViewDetails: (service: Service) => void;
}

export function ServiceCard({ service, onViewDetails }: ServiceCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <motion.div
      className="service-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
        />
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Badge */}
        {service.badge && (
          <span className="badge-tag">{service.badge}</span>
        )}

        {/* Title */}
        <h3 className="text-base font-semibold text-foreground line-clamp-1">
          {service.title}
        </h3>

        {/* Vendor and Rating */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span>{service.vendor}</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-medium text-foreground">{service.rating}</span>
            <span className="text-muted-foreground">({service.reviewCount})</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {service.description}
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
          <Button
            onClick={() => onViewDetails(service)}
            className="flex-shrink-0 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-sm"
          >
            View Details
          </Button>
        </div>
      </div>
    </motion.div>
  );
}