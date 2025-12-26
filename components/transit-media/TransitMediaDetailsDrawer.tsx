// components/transit-media/TransitMediaDetailsDrawer.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Bookmark, 
  Undo2, 
  Share2, 
  ChevronLeft, 
  ChevronRight,
  ShoppingCart,
  Plus,
  Minus,
  FileText,
  Eye
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { TransitMediaVehicle } from './TransitMediaCard';

interface TransitMediaDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  vehicle: TransitMediaVehicle | null;
}

// Ad specification types
interface AdSpecification {
  id: string;
  name: string;
  description: string;
  size: string;
  pricePerDay: number;
  isPopular?: boolean;
  isLocalCampaign?: boolean;
}

// Campaign duration options
const durationOptions = [
  { days: 7, label: '7 Days' },
  { days: 15, label: '15 Days' },
  { days: 30, label: '30 Days' },
  { days: 45, label: '45 Days' },
  { days: 60, label: '60 Days' },
  { days: 90, label: '90 Days' },
  { days: 180, label: '180 Days' },
  { days: 365, label: '365 Days' },
];

// Quantity discount tiers
interface DiscountTier {
  minUnits: number;
  maxUnits: number | null;
  discount: number;
  label: string;
}

const quantityDiscounts: DiscountTier[] = [
  { minUnits: 50, maxUnits: 99, discount: 0, label: 'Base Rate' },
  { minUnits: 100, maxUnits: 199, discount: 10, label: '-10%' },
  { minUnits: 200, maxUnits: 499, discount: 20, label: '-20%' },
  { minUnits: 500, maxUnits: null, discount: 30, label: '-30%' },
];

// Duration savings tiers
const durationSavings = [
  { minDays: 30, maxDays: 59, discount: 5, label: '-5%' },
  { minDays: 60, maxDays: 89, discount: 10, label: '-10%' },
  { minDays: 90, maxDays: null, discount: 15, label: '-15%' },
];

export function TransitMediaDetailsDrawer({ open, onClose, vehicle }: TransitMediaDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'route' | 'reviews' | 'vendor'>('details');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(50);
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [selectedSpecification, setSelectedSpecification] = useState<string>('spec1');

  if (!vehicle) return null;

  // Mock specifications - in real app, fetch from API based on vehicle type
  const specifications: AdSpecification[] = [
    {
      id: 'spec1',
      name: 'Auto Hood Back panel',
      description: 'Advertisements will be printed out on a high-quality...',
      size: 'Hood + Rear Rexine',
      pricePerDay: 200,
      isPopular: false,
    },
    {
      id: 'spec2',
      name: 'Auto Back Panel stickers',
      description: 'Advertisements will be made of vinyl stickers Poster...',
      size: 'Back Window Vinyl',
      pricePerDay: 150,
    },
    {
      id: 'spec3',
      name: 'Auto with Backlit',
      description: 'Outfitted with backlit advertising boxes on all four...',
      size: '4-Side Backlit Box',
      pricePerDay: 350,
      isPopular: true,
    },
  ];

  // Mock images
  const images = [
    vehicle.image,
    vehicle.image,
    vehicle.image,
    vehicle.image,
  ];

  const selectedSpec = specifications.find(s => s.id === selectedSpecification) || specifications[0];

  // Calculate pricing
  const baseRate = selectedSpec.pricePerDay * quantity * selectedDuration;
  const printingCost = 115000;
  const installationCost = 75000;
  const maintenanceCost = 50000;
  const subtotal = baseRate + printingCost + installationCost + maintenanceCost;
  const gstAmount = subtotal * 0.18;
  const totalCost = subtotal + gstAmount;

  // Calculate available quantity discount
  const applicableQuantityDiscount = [...quantityDiscounts]
    .reverse()
    .find(tier => quantity >= tier.minUnits && (tier.maxUnits === null || quantity <= tier.maxUnits));

  // Calculate available duration discount
  const applicableDurationDiscount = [...durationSavings]
    .reverse()
    .find(tier => selectedDuration >= tier.minDays && (tier.maxDays === null || selectedDuration <= tier.maxDays));

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const incrementQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decrementQuantity = () => {
    setQuantity(prev => Math.max(vehicle.min_units, prev - 1));
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[640px] lg:w-[900px] xl:w-[1000px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
              <h2 className="text-lg font-semibold text-gray-900">{vehicle.name}</h2>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Bookmark className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Undo2 className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Share2 className="w-5 h-5 text-gray-600" />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 min-h-full">
                {/* Left Column - Image and Details */}
                <div className="p-6 border-r border-gray-200 bg-gray-50">
                  {/* Image Carousel */}
                  <div className="mb-6">
                    <div className="relative aspect-[16/10] bg-gray-200 rounded-lg overflow-hidden">
                      <Image
                        src={images[currentImageIndex]}
                        alt={vehicle.name}
                        fill
                        className="object-cover"
                      />
                      
                      {/* AR View Button */}
                      <button className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                        <Eye className="w-4 h-4" />
                        AR View
                      </button>

                      {/* Navigation Arrows */}
                      <button
                        onClick={handlePrevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleNextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      {/* Image Counter */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/60 text-white text-sm rounded-full">
                        {currentImageIndex + 1} / {images.length}
                      </div>
                    </div>

                    {/* Thumbnail Images */}
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {images.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={cn(
                            "relative aspect-square bg-gray-200 rounded-lg overflow-hidden border-2 transition-all",
                            currentImageIndex === idx ? "border-blue-600" : "border-transparent"
                          )}
                        >
                          <Image src={img} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center gap-6 border-b border-gray-200 mb-4">
                    {(['details', 'route', 'reviews', 'vendor'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                          "pb-3 text-sm font-medium capitalize relative",
                          activeTab === tab
                            ? "text-blue-600"
                            : "text-gray-600 hover:text-gray-900"
                        )}
                      >
                        {tab}
                        {activeTab === tab && (
                          <motion.div
                            layoutId="activeTab"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'details' && (
                    <div className="space-y-6">
                      {/* About This Specification */}
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-2">
                          About This Specification
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          Advertisements will be printed out on a high-quality, weather-resistant material like rexine and then mounted on the hood of the auto.
                        </p>
                      </div>

                      {/* Detailed Specifications */}
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">
                          Detailed Specifications
                        </h3>

                        <div className="grid grid-cols-2 gap-6">
                          {/* Selected Format */}
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-semibold text-blue-600 uppercase">
                                Selected Format
                              </span>
                              <span className="text-blue-600">✓</span>
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {selectedSpec.name}
                            </p>
                          </div>

                          {/* Display Area */}
                          <div>
                            <div className="text-xs font-semibold text-blue-600 uppercase mb-2">
                              Display Area
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {selectedSpec.size}
                            </p>
                          </div>
                        </div>

                        {/* Vehicle Details */}
                        <div className="mt-6">
                          <div className="text-xs font-semibold text-gray-600 uppercase mb-3">
                            Vehicle Details
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="text-xs text-gray-500 mb-1">Hood Size</div>
                              <div className="text-sm font-medium text-gray-900">
                                3&apos; x 2&apos; (6 Sqft)
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500 mb-1">Back Size</div>
                              <div className="text-sm font-medium text-gray-900">
                                2.5&apos; x 2&apos; (5 Sqft)
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500 mb-1">Side Size</div>
                              <div className="text-sm font-medium text-gray-900">
                                4&apos; x 2&apos; (8 Sqft) each
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500 mb-1">Material</div>
                              <div className="text-sm font-medium text-gray-900">
                                Premium Vinyl with LED Backlit Panels
                              </div>
                            </div>
                            <div className="col-span-2">
                              <div className="text-xs text-gray-500 mb-1">Lighting</div>
                              <div className="text-sm font-medium text-gray-900">
                                LED Backlit (6 PM - 6 AM Auto-on)
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column - Booking Form */}
                <div className="p-6 bg-white">
                  {/* Min Order Badge */}
                  <div className="flex items-center justify-between mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-orange-600 uppercase">
                          ⚠ Min Order
                        </span>
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        {vehicle.min_units} <span className="text-sm font-normal text-gray-600">AUTO RICKSHAWs</span>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        Minimum 30 days booking required
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold text-orange-600 uppercase mb-1">
                        Min Billing
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        ₹{vehicle.price_per_unit}L
                      </div>
                    </div>
                  </div>

                  {/* Select Ad Specification */}
                  <div className="mb-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-3">
                      Select Ad Specification
                    </h3>
                    <div className="space-y-2">
                      {specifications.map((spec) => (
                        <button
                          key={spec.id}
                          onClick={() => setSelectedSpecification(spec.id)}
                          className={cn(
                            "w-full p-3 border-2 rounded-lg text-left transition-all relative",
                            selectedSpecification === spec.id
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          )}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <div className={cn(
                                  "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                                  selectedSpecification === spec.id
                                    ? "border-blue-500"
                                    : "border-gray-300"
                                )}>
                                  {selectedSpecification === spec.id && (
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                  )}
                                </div>
                                <span className="text-sm font-semibold text-gray-900">
                                  {spec.name}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 ml-6 line-clamp-1">
                                {spec.description}
                              </p>
                              <p className="text-xs text-gray-500 ml-6 mt-1">
                                Size: {spec.size}
                              </p>
                            </div>
                            <div className="text-right ml-4">
                              <div className="text-base font-bold text-gray-900">
                                ₹{spec.pricePerDay}/day
                              </div>
                              {spec.isPopular && (
                                <span className="inline-block mt-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] font-semibold rounded">
                                  Popular
                                </span>
                              )}
                              {spec.isLocalCampaign && (
                                <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-semibold rounded">
                                  Local Campaign
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Select Quantity */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-semibold text-gray-900">
                        Select Quantity
                      </h3>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded">
                        Small Campaign
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={decrementQuantity}
                        disabled={quantity <= vehicle.min_units}
                        className="w-12 h-12 border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <div className="flex-1">
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(vehicle.min_units, parseInt(e.target.value) || vehicle.min_units))}
                          className="w-full h-12 text-center text-2xl font-bold border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        onClick={incrementQuantity}
                        className="w-12 h-12 border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      30 units still available from fleet of 150
                    </p>
                  </div>

                  {/* Campaign Duration */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-semibold text-gray-900">
                        Campaign Duration
                      </h3>
                      <span className="text-xs font-semibold text-green-600">
                        Save on longer durations
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {durationOptions.map((option) => (
                        <button
                          key={option.days}
                          onClick={() => setSelectedDuration(option.days)}
                          className={cn(
                            "px-3 py-2 text-sm font-medium border-2 rounded-lg transition-all",
                            selectedDuration === option.days
                              ? "border-blue-500 bg-blue-50 text-blue-600"
                              : "border-gray-200 text-gray-700 hover:border-gray-300"
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Discounts */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {/* Quantity Discounts */}
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="text-lg">🔥</span>
                        <span className="text-xs font-semibold text-gray-900">
                          Quantity Discounts
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {quantityDiscounts.map((tier) => (
                          <div
                            key={`${tier.minUnits}-${tier.maxUnits}`}
                            className={cn(
                              "flex items-center justify-between text-xs",
                              applicableQuantityDiscount === tier
                                ? "font-semibold text-green-700 bg-green-100 px-2 py-1 rounded"
                                : "text-gray-600"
                            )}
                          >
                            <span>
                              {tier.minUnits}-{tier.maxUnits || '999'} units
                            </span>
                            <span>{tier.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Duration Savings */}
                    <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="text-lg">⏱</span>
                        <span className="text-xs font-semibold text-gray-900">
                          Duration Savings
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {durationSavings.map((tier) => (
                          <div
                            key={`${tier.minDays}-${tier.maxDays}`}
                            className={cn(
                              "flex items-center justify-between text-xs",
                              applicableDurationDiscount === tier
                                ? "font-semibold text-green-700 bg-green-100 px-2 py-1 rounded"
                                : "text-gray-600"
                            )}
                          >
                            <span>
                              {tier.minDays}-{tier.maxDays || '365'} Days
                            </span>
                            <span>{tier.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">
                      PRICE BREAKDOWN
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Format:</span>
                        <span className="font-medium text-gray-900">{selectedSpec.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Base Rate (30 days):</span>
                        <span className="font-medium text-gray-900">
                          ₹{baseRate.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Printing/Content:</span>
                        <span className="font-medium text-gray-900">
                          ₹{printingCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Installation:</span>
                        <span className="font-medium text-gray-900">
                          ₹{installationCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Maintenance:</span>
                        <span className="font-medium text-gray-900">
                          ₹{maintenanceCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-px bg-gray-300 my-2" />
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">GST (18%):</span>
                        <span className="font-medium text-gray-900">
                          ₹{Math.round(gstAmount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Total Cost */}
                  <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Total Campaign Cost</span>
                      <span className="text-xs text-green-600 font-semibold flex items-center gap-1">
                        ✓ All Inclusive
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      ₹{Math.round(totalCost).toLocaleString('en-IN')}
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span>Includes 18% GST</span>
                      <span>Includes Production</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <button className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                      <FileText className="w-5 h-5" />
                      Add to Budget List
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <button className="py-3 border border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
                        <Plus className="w-5 h-5" />
                        Add to Campaign
                      </button>
                      <button className="py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                        <FileText className="w-5 h-5" />
                        Custom Quote
                      </button>
                    </div>
                    <button className="w-full py-3.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-lg">
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}