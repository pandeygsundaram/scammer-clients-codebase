import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Building2, Star, ChevronLeft, ChevronRight, Check, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import Image from 'next/image';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({ product, onViewDetails }: ProductCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  const categoryColors = {
    POSTER: 'bg-badge-blue text-badge-blue-text',
    FLEX: 'bg-badge-blue text-badge-blue-text',
    STANDEE: 'bg-badge-blue text-badge-blue-text',
    MERCHANDISE: 'bg-badge-purple text-badge-purple-text',
    'ID CARD': 'bg-badge-green text-badge-green-text',
  };

  return (
    <motion.div
      className="bg-card rounded-2xl border border-border overflow-hidden transition-shadow hover:shadow-lg"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Image Carousel */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={product.images[currentImageIndex]}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        
        {/* Navigation arrows - show on hover */}
        {isHovered && product.images.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-card/90 rounded-full flex items-center justify-center shadow-md hover:bg-card transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-card/90 rounded-full flex items-center justify-center shadow-md hover:bg-card transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </>
        )}

        {/* Image indicators */}
        {product.images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {product.images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  index === currentImageIndex
                    ? "bg-card w-6"
                    : "bg-card/50"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 lg:p-5">
        {/* Category Badge */}
        <span className={cn(
          "inline-block px-2.5 py-1 text-xs font-semibold rounded-md mb-3",
          categoryColors[product.category]
        )}>
          {product.category}
        </span>

        {/* Title */}
        <h3 className="text-base lg:text-lg font-semibold text-foreground mb-2 leading-tight">
          {product.name}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-muted-foreground mb-3">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">{product.location}</span>
        </div>

        {/* Vendor */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">{product.vendor.name}</span>
            {product.vendor.verified && (
              <span className="w-4 h-4 bg-verified rounded-full flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-primary-foreground" />
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-star text-star" />
            <span className="text-sm font-semibold text-foreground">{product.vendor.rating}</span>
          </div>
        </div>

        {/* Min/Time Stats */}
        <div className="flex items-center border border-border rounded-lg overflow-hidden mb-4">
          <div className="flex-1 py-2.5 px-3 text-center border-r border-border">
            <div className="text-xs text-muted-foreground mb-0.5">MIN</div>
            <div className="text-base lg:text-lg font-bold text-foreground">
              {product.minQuantity} <span className="text-sm font-normal">{product.minUnit}</span>
            </div>
          </div>
          <div className="flex-1 py-2.5 px-3 text-center">
            <div className="text-xs text-muted-foreground mb-0.5">TIME</div>
            <div className="text-base lg:text-lg font-bold text-foreground">
              {product.deliveryTime} <span className="text-sm font-normal">{product.deliveryUnit}</span>
            </div>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground mb-0.5">STARTING FROM</div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl lg:text-2xl font-bold text-foreground">₹{product.startingPrice}</span>
              <span className="text-sm text-muted-foreground">/ {product.priceUnit}</span>
            </div>
          </div>
          <motion.button
            onClick={() => onViewDetails(product)}
            className="flex items-center gap-2 px-4 lg:px-5 py-2.5 lg:py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="hidden sm:inline">View Details</span>
            <span className="sm:hidden">Details</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
