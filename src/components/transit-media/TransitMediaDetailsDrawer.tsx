// components/transit-media/TransitMediaDetailsDrawer.tsx
'use client';

import { useState, useEffect } from 'react';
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
  Eye,
  Loader2
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { TransitMediaVehicle } from './TransitMediaCard';
import { getTransitMediaDetails, type TransitMediaDetailsResponse, type AdFormat } from '@/lib/api/transit-media';
import toast from 'react-hot-toast';

interface TransitMediaDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  vehicle: TransitMediaVehicle | null;
}

// Campaign duration options
const durationOptions = [
  { days: 1, label: '1 Day' },
  { days: 7, label: '7 Days' },
  { days: 15, label: '15 Days' },
  { days: 30, label: '30 Days' },
  { days: 45, label: '45 Days' },
  { days: 60, label: '60 Days' },
  { days: 90, label: '90 Days' },
  { days: 180, label: '180 Days' },
];

export function TransitMediaDetailsDrawer({ open, onClose, vehicle }: TransitMediaDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'route' | 'reviews' | 'vendor'>('details');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedDuration, setSelectedDuration] = useState(1);
  const [selectedSpecification, setSelectedSpecification] = useState<string>('');
  
  // API data
  const [detailsData, setDetailsData] = useState<TransitMediaDetailsResponse | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  // Load details when drawer opens or parameters change
  useEffect(() => {
    if (open && vehicle && selectedSpecification) {
      loadVehicleDetails();
    }
  }, [open, vehicle?.id, quantity, selectedDuration, selectedSpecification]);

  // Set initial specification when data loads
  useEffect(() => {
    if (detailsData && detailsData.data.ad_details.ad_format.length > 0 && !selectedSpecification) {
      const firstFormat = detailsData.data.ad_details.ad_format[0];
      setSelectedSpecification(firstFormat.id);
    }
  }, [detailsData]);

  // Reset state when drawer closes
  useEffect(() => {
    if (!open) {
      setCurrentImageIndex(0);
      setActiveTab('details');
      setQuantity(1);
      setSelectedDuration(1);
      setSelectedSpecification('');
      setDetailsData(null);
      setDetailsError(null);
    }
  }, [open]);

  const loadVehicleDetails = async () => {
    if (!vehicle || !selectedSpecification) return;

    setLoadingDetails(true);
    setDetailsError(null);

    try {
      console.log('🚀 Loading vehicle details:', {
        vehicleId: vehicle.id,
        adFormat: selectedSpecification,
        quantity,
        duration: selectedDuration,
      });

      const data = await getTransitMediaDetails(vehicle.id, {
        ad_format: selectedSpecification,
        no_of_vehicles: quantity,
        duration: selectedDuration,
      });

      console.log('✅ Vehicle details loaded:', data);
      setDetailsData(data);

    } catch (err) {
      console.error('❌ Error loading vehicle details:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load details';
      setDetailsError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingDetails(false);
    }
  };

  if (!vehicle) return null;

  const specifications: AdFormat[] = detailsData?.data.ad_details.ad_format || [];
  const selectedSpec = detailsData?.data.ad_details.ad_format_selected;
  
  // Images from API or fallback to vehicle image
  const images = selectedSpec?.images.length 
    ? selectedSpec.images.map(img => img.image)
    : [vehicle.image, vehicle.image, vehicle.image, vehicle.image];

  // Calculate available quantity discount
  const vehicleDiscounts = selectedSpec?.discount.vehicle || [];
  const applicableQuantityDiscount = [...vehicleDiscounts]
    .reverse()
    .find(tier => quantity >= tier.min_qty && quantity <= tier.max_qty);

  // Calculate available duration discount
  const daysDiscounts = selectedSpec?.discount.days || [];
  const applicableDurationDiscount = [...daysDiscounts]
    .reverse()
    .find(tier => selectedDuration >= tier.min_qty && selectedDuration <= tier.max_qty);

  // Pricing from API
  const subTotal = detailsData?.data.sub_total || 0;
  const installation = detailsData?.data.installation || 0;
  const taxableAmount = detailsData?.data.taxable_amount || 0;
  const gst = detailsData?.data.gst || 0;
  const totalCost = detailsData?.data.total || 0;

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
    setQuantity(prev => Math.max(1, prev - 1));
  };

  const handleAddToCart = () => {
    if (!detailsData) return;
    
    toast.success(`Added ${vehicle.name} to cart!`, {
      duration: 3000,
      position: 'top-right',
    });
    
    console.log('🛒 Added to cart:', {
      vehicle: vehicle.id,
      specification: selectedSpecification,
      quantity,
      duration: selectedDuration,
      totalCost,
    });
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
              {loadingDetails && !detailsData ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                  <p className="text-gray-600">Loading vehicle details...</p>
                </div>
              ) : detailsError ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="text-red-500 text-6xl mb-4">⚠️</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Details</h3>
                  <p className="text-gray-600 mb-6 max-w-md text-center">{detailsError}</p>
                  <button
                    onClick={loadVehicleDetails}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 min-h-full">
                  {/* Left Column - Image and Details */}
                  <div className="p-6 border-r border-gray-200 bg-gray-50">
                    {/* Image Carousel */}
                    <div className="mb-6">
                      <div className="relative aspect-[16/10] bg-gray-200 rounded-lg overflow-hidden">
                        <Image
                          src={images[currentImageIndex] || vehicle.image}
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
                        {images.length > 1 && (
                          <>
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
                          </>
                        )}

                        {/* Image Counter */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/60 text-white text-sm rounded-full">
                          {currentImageIndex + 1} / {images.length}
                        </div>
                      </div>

                      {/* Thumbnail Images */}
                      {images.length > 1 && (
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
                      )}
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
                    {activeTab === 'details' && selectedSpec && (
                      <div className="space-y-6">
                        {/* About This Specification */}
                        <div>
                          <h3 className="text-base font-semibold text-gray-900 mb-2">
                            About This Specification
                          </h3>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {selectedSpec.description}
                          </p>
                        </div>

                        {/* Detailed Specifications */}
                        {selectedSpec.dimension && (
                          <div>
                            <h3 className="text-base font-semibold text-gray-900 mb-4">
                              Vehicle Dimensions
                            </h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <div className="text-xs text-gray-500 mb-1">Hood Size</div>
                                <div className="text-sm font-medium text-gray-900">
                                  {selectedSpec.dimension.hood_width}&apos; x {selectedSpec.dimension.hood_height}&apos;
                                </div>
                              </div>
                              <div>
                                <div className="text-xs text-gray-500 mb-1">Back Size</div>
                                <div className="text-sm font-medium text-gray-900">
                                  {selectedSpec.dimension.back_size_width}&apos; x {selectedSpec.dimension.back_size_height}&apos;
                                </div>
                              </div>
                              <div>
                                <div className="text-xs text-gray-500 mb-1">Side Size</div>
                                <div className="text-sm font-medium text-gray-900">
                                  {selectedSpec.dimension.side_size_width}&apos; x {selectedSpec.dimension.side_size_height}&apos; each
                                </div>
                              </div>
                              {selectedSpec.material_specification && (
                                <div>
                                  <div className="text-xs text-gray-500 mb-1">Material</div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {selectedSpec.material_specification}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Vehicle Data */}
                        {selectedSpec.vehicle_data && selectedSpec.vehicle_data.length > 0 && (
                          <div>
                            <h3 className="text-base font-semibold text-gray-900 mb-3">
                              Vehicle Information
                            </h3>
                            <div className="space-y-2">
                              {selectedSpec.vehicle_data.map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                                  <span className="text-sm text-gray-600">{item.label}:</span>
                                  <span className="text-sm font-medium text-gray-900">{item.value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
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
                          {vehicle.min_units} <span className="text-sm font-normal text-gray-600">vehicles</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-semibold text-orange-600 uppercase mb-1">
                          Base Rate
                        </div>
                        <div className="text-lg font-bold text-gray-900">
                          ₹{selectedSpec?.cost_per_day || 0}/day
                        </div>
                      </div>
                    </div>

                    {/* Select Ad Specification */}
                    {specifications.length > 0 && (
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
                                  <p className="text-xs text-gray-600 ml-6 line-clamp-2">
                                    {spec.description}
                                  </p>
                                </div>
                                <div className="text-right ml-4">
                                  <div className="text-base font-bold text-gray-900">
                                    ₹{spec.cost_per_day}/day
                                  </div>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Select Quantity */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-base font-semibold text-gray-900">
                          Select Quantity
                        </h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={decrementQuantity}
                          disabled={quantity <= 1}
                          className="w-12 h-12 border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <div className="flex-1">
                          <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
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
                    </div>

                    {/* Campaign Duration */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-base font-semibold text-gray-900">
                          Campaign Duration
                        </h3>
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
                    {(vehicleDiscounts.length > 0 || daysDiscounts.length > 0) && (
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        {/* Quantity Discounts */}
                        {vehicleDiscounts.length > 0 && (
                          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                            <div className="flex items-center gap-1.5 mb-2">
                              <span className="text-lg">🔥</span>
                              <span className="text-xs font-semibold text-gray-900">
                                Quantity Discounts
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {vehicleDiscounts.map((tier, idx) => (
                                <div
                                  key={idx}
                                  className={cn(
                                    "flex items-center justify-between text-xs",
                                    applicableQuantityDiscount === tier
                                      ? "font-semibold text-green-700 bg-green-100 px-2 py-1 rounded"
                                      : "text-gray-600"
                                  )}
                                >
                                  <span>
                                    {tier.min_qty}-{tier.max_qty} units
                                  </span>
                                  <span>-{tier.discount}%</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Duration Savings */}
                        {daysDiscounts.length > 0 && (
                          <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                            <div className="flex items-center gap-1.5 mb-2">
                              <span className="text-lg">⏱</span>
                              <span className="text-xs font-semibold text-gray-900">
                                Duration Savings
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {daysDiscounts.map((tier, idx) => (
                                <div
                                  key={idx}
                                  className={cn(
                                    "flex items-center justify-between text-xs",
                                    applicableDurationDiscount === tier
                                      ? "font-semibold text-green-700 bg-green-100 px-2 py-1 rounded"
                                      : "text-gray-600"
                                  )}
                                >
                                  <span>
                                    {tier.min_qty}-{tier.max_qty} Days
                                  </span>
                                  <span>-{tier.discount}%</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Price Breakdown */}
                    {detailsData && (
                      <>
                        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            PRICE BREAKDOWN
                          </h3>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-gray-600">Subtotal:</span>
                              <span className="font-medium text-gray-900">
                                ₹{Math.round(subTotal).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-gray-600">Installation:</span>
                              <span className="font-medium text-gray-900">
                                ₹{Math.round(installation).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="h-px bg-gray-300 my-2" />
                            <div className="flex items-center justify-between">
                              <span className="text-gray-600">GST ({gst}%):</span>
                              <span className="font-medium text-gray-900">
                                ₹{Math.round(totalCost - taxableAmount).toLocaleString('en-IN')}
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
                            <span>Includes {gst}% GST</span>
                            <span>Includes Installation</span>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <button 
                        disabled={loadingDetails}
                        className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <FileText className="w-5 h-5" />
                        Add to Budget List
                      </button>
                      <button 
                        onClick={handleAddToCart}
                        disabled={loadingDetails || !detailsData}
                        className="w-full py-3.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loadingDetails ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-5 h-5" />
                            Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
