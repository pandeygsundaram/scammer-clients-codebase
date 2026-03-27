'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Building2, Star, ChevronLeft, ChevronRight, Check, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import Image from 'next/image';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  viewMode?: 'grid' | 'list';
}

export function ProductCard({ product, onViewDetails, viewMode = 'grid' }: ProductCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
 const imageSrc =
  product.images?.length > 0 &&
  typeof product.images[currentImageIndex] === "string" &&
  product.images[currentImageIndex].trim() !== ""
    ? product.images[currentImageIndex]
    : null;

 const nextImage = () => {
  if (!product.images?.length) return;
  setCurrentImageIndex((prev) => (prev + 1) % product.images?.length);
};

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images?.length) % product.images?.length);
  };

  const categoryColors: Record<string, string> = {
    POSTER: 'bg-blue-500 text-white',
    FLEX: 'bg-purple-500 text-white',
    STANDEE: 'bg-green-500 text-white',
    MERCHANDISE: 'bg-orange-500 text-white',
    'ID CARD': 'bg-pink-500 text-white',
  };

  // LIST VIEW
  if (viewMode === 'list') {
    return (
      <div
        className="bg-white dark:bg-card rounded-lg overflow-hidden border border-gray-200 dark:border-border hover:shadow-md transition-all duration-200 cursor-pointer"
        onClick={() => onViewDetails(product)}
      >
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr_220px] gap-5 p-5 items-center">
          {/* Image - Left Side */}
          <div className="relative w-full h-[120px] flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
           {imageSrc ? (
  <Image
    src={imageSrc}
    alt={product.name}
    fill
    className="object-cover"
  />
) : (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
      <Building2 className="w-5 h-5 text-blue-500" />
    </div>
    <p className="text-xs font-semibold text-blue-700 text-center line-clamp-2">
      {product.name}
    </p>
  </div>
)}
            {product.images?.length > 1 && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
                {product.images.map((_, index) => (
                  <div
                    key={index}
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      index === currentImageIndex ? "bg-white" : "bg-white/50"
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Content - Middle Section */}
          <div className="flex flex-col justify-center min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn(
                "px-2 py-0.5 text-xs font-semibold rounded",
                categoryColors[product.category]
              )}>
                {product.category}
              </span>
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-foreground mb-0.5">
              {product.name}
            </h3>
            
            <p className="text-xs text-gray-600 dark:text-muted-foreground mb-3">
              {product.vendor.name} • {product.location}
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  MIN Order
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {product.minQuantity} {product.minUnit}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Delivery
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground">
                  {product.deliveryTime} {product.deliveryUnit}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Location
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground line-clamp-1">
                  {product.location}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-gray-500 dark:text-muted-foreground uppercase mb-0.5 tracking-wide">
                  Rating
                </div>
                <div className="text-sm font-bold text-gray-900 dark:text-foreground flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  {product.vendor.rating}
                </div>
              </div>
            </div>
          </div>

          {/* Action Button - Right Side */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-3 mt-auto">
            <div className="flex-shrink-0">
              <div className="text-[10px] text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wide">
                Starting from
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-semibold text-gray-900 dark:text-foreground">
                  ₹{product.startingPrice}
                </span>
              </div>
              <div className="text-[10px] text-gray-500 dark:text-muted-foreground">
                per {product.priceUnit}
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(product);
              }}
              className="w-full sm:w-auto flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GRID VIEW - Compact Size
  return (
    <motion.div
      className="bg-white dark:bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100 dark:border-border flex flex-col h-full cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onViewDetails(product)}
    >
      {/* Image Section - Reduced Height */}
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0">
        {imageSrc ? (
  <Image
    src={imageSrc}
    alt={product.name}
    fill
    className="object-cover"
    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  />
) : (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
      <Building2 className="w-5 h-5 text-blue-500" />
    </div>
    <p className="text-xs font-semibold text-blue-700 text-center line-clamp-2">
      {product.name}
    </p>
  </div>
)}
        {/* Navigation arrows - show on hover */}
        {isHovered && product.images?.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white transition-colors"
            >
              <ChevronLeft className="w-3 h-3 text-gray-900" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white transition-colors"
            >
              <ChevronRight className="w-3 h-3 text-gray-900" />
            </button>
          </>
        )}

        {/* Image indicators */}
        {product.images?.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
            {product.images.map((_, index) => (
              <button
                key={index}
                onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(index); }}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all",
                  index === currentImageIndex
                    ? "bg-white w-4"
                    : "bg-white/50"
                )}
              />
            ))}
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-2 right-2 z-10">
          <span className={cn(
            "px-2 py-0.5 text-xs font-semibold rounded shadow-lg",
            categoryColors[product.category]
          )}>
            {product.category}
          </span>
        </div>
      </div>

      {/* Content Section - Compact */}
      <div className="p-3 flex flex-col flex-1">
        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-900 dark:text-foreground mb-1 line-clamp-1">
          {product.name}
        </h3>

        {/* Location & Vendor */}
        <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-muted-foreground mb-2">
          <MapPin className="w-3 h-3" />
          <span className="truncate">{product.location}</span>
        </div>

        {/* Vendor Info */}
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
          <div className="flex items-center gap-1.5 min-w-0">
            <Building2 className="w-3 h-3 text-gray-500 flex-shrink-0" />
            <span className="text-xs font-medium text-gray-900 truncate">{product.vendor.name}</span>
            {product.vendor.verified && (
              <Check className="w-3 h-3 text-blue-500 flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold text-gray-900">{product.vendor.rating}</span>
          </div>
        </div>

        {/* Stats - Compact */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-3 text-xs">
          <div>
            <div className="text-[9px] text-gray-500 uppercase mb-0.5">MIN</div>
            <div className="font-bold text-gray-900">{product.minQuantity} {product.minUnit}</div>
          </div>
          <div>
            <div className="text-[9px] text-gray-500 uppercase mb-0.5">TIME</div>
            <div className="font-bold text-gray-900">{product.deliveryTime} {product.deliveryUnit}</div>
          </div>
        </div>

        {/* Price and Button */}
        <div className="flex items-center justify-between gap-2 mt-auto">
          <div className="flex-shrink-0">
            <div className="text-[9px] text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wide">
              From
            </div>
            <div className="text-base font-bold text-gray-900 dark:text-foreground">
              ₹{product.startingPrice}
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(product);
            }}
            className="flex-shrink-0 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-sm"
          >
            <span>+</span>
            View
          </button>
        </div>
      </div>
    </motion.div>
  );
}