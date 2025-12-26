// components/transit-media/TransitMediaCard.tsx
'use client';

import { MapPin, Star, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export interface TransitMediaVehicle {
  id: string;
  type: 'autorickshaw' | 'tricycle' | 'cab' | 'bus' | 'metro' | 'mobile-van' | 'central-railway';
  name: string;
  branding_type: string;
  location: string;
  city: string;
  state: string;
  min_units: number;
  price_per_unit: number;
  original_price?: number;
  discount_percentage?: number;
  rating: number;
  total_reviews: number;
  verified: boolean;
  provider: string;
  provider_type: 'Transit Media' | string;
  image: string;
  availability: number;
}

interface TransitMediaCardProps {
  vehicle: TransitMediaVehicle;
  onViewDetails: (vehicle: TransitMediaVehicle) => void;
  onBookNow: (vehicle: TransitMediaVehicle) => void;
}

export function TransitMediaCard({ vehicle, onViewDetails, onBookNow }: TransitMediaCardProps) {
  const discountedPrice = vehicle.original_price 
    ? vehicle.original_price - (vehicle.original_price * (vehicle.discount_percentage || 0) / 100)
    : vehicle.price_per_unit * 30;

  return (
    <div 
      className="w-full bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
    >
      {/* Image */}
      <div className="relative h-[140px] bg-gray-100">
        <Image
          src={vehicle.image}
          alt={vehicle.name}
          fill
          className="object-cover"
        />
        {vehicle.discount_percentage && vehicle.discount_percentage > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
            {vehicle.discount_percentage}% off
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col flex-1">
        {/* Type Badge */}
        <div className="mb-2">
          <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-semibold uppercase rounded">
            {vehicle.type.replace('-', ' ')}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-900 mb-1">
          {vehicle.name}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
          <MapPin className="w-3 h-3" />
          <span>{vehicle.location}</span>
        </div>

        {/* Pricing Info */}
        <div className="mb-2">
          <div className="flex items-center gap-1 text-[10px]">
            <span className="text-orange-600 font-medium">
              Min: {vehicle.min_units} units
            </span>
            <span className="text-gray-400">•</span>
            <span className="text-blue-600 font-medium">
              ₹{vehicle.price_per_unit}L
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-blue-600">
              ₹{Math.round(discountedPrice).toLocaleString('en-IN')}
            </span>
            {vehicle.original_price && (
              <span className="text-xs text-gray-400 line-through">
                ₹{vehicle.original_price.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <div className="text-[10px] text-gray-500">/vehicle/day</div>
          {vehicle.discount_percentage && vehicle.discount_percentage > 0 && (
            <div className="text-xs text-green-600 font-medium mt-0.5">
              {vehicle.discount_percentage}% off
            </div>
          )}
        </div>

        {/* Provider & Rating */}
        <div className="flex items-center justify-between mb-3 mt-auto">
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-gray-200 rounded flex items-center justify-center">
              <MapPin className="w-2.5 h-2.5 text-gray-600" />
            </div>
            <span className="text-[10px] text-gray-700 font-medium">
              {vehicle.provider}
            </span>
            {vehicle.verified && (
              <CheckCircle className="w-3 h-3 text-blue-500" />
            )}
            {vehicle.verified && (
              <span className="text-[9px] text-blue-600 font-medium">Verified</span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold text-gray-900">
              {vehicle.rating}
            </span>
            <span className="text-[10px] text-gray-500">
              ({vehicle.total_reviews})
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onViewDetails(vehicle)}
            className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50 transition-colors"
          >
            View Details
          </button>
          <button
            onClick={() => onBookNow(vehicle)}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}