// components/hoarding/DetailDrawer.tsx

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  X, Heart, Share2, Eye, MapPin, Calendar, Clock,
  Phone, Mail, MessageCircle, ChevronRight, ChevronDown,
  ShoppingCart, Check, Loader2, Star, Zap, Ruler,
  ChevronLeft, Building2, Lightbulb, Wallet,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProducerHoardingUI } from '@/types/hoarding-producer';
import { hoardingProducerAPI, ProducerHoardingDetail } from '@/features/hoarding/api/hoardingProducer';
import { useCartStore } from "@/store/useCartStore";

import Image from 'next/image';

interface DetailDrawerProps {
  hoarding: ProducerHoardingUI;
  onClose: () => void;
  onCompare?: (id: string) => void;
}

function formatCurrency(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

function formatImpression(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

export function DetailDrawer({ hoarding, onClose, onCompare }: DetailDrawerProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedDurationDays, setSelectedDurationDays] = useState<number | null>(null);
  const [detail, setDetail] = useState<ProducerHoardingDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const { addBillboardToCart, isBillboardInCart, isLoading: cartLoading } = useCartStore();

  const isInCart = isBillboardInCart(hoarding.id);

  // Load full detail from API on mount
  useEffect(() => {
    loadDetail();
  }, [hoarding.id]);

  const loadDetail = async () => {
    try {
      setLoadingDetail(true);
      const data = await hoardingProducerAPI.getHoardingDetail(hoarding.id);
      setDetail(data);

      // Auto-select first duration if available
      const durations = data.price_details && !('error' in data.price_details) && data.price_details.duration_pricing
        ? data.price_details.duration_pricing
        : [];
      if (durations && durations.length > 0) {
        setSelectedDurationDays(durations[0].days);
      }
    } catch (error) {
      console.warn('Detail API failed, using listing data as fallback:', error);
      setDetail(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Derived data
  const loc = detail?.location_details || null;
  const price = detail?.price_details && !('error' in detail.price_details) ? detail.price_details : null;
  const hoardDetails = detail?.hoarding_details || null;
  const durationPricing = price?.duration_pricing || [];
  const specialFeatures = detail?.special_features || [];

  // Use listing-level price data as fallback
  const fallbackPrice = !price && hoarding.priceDetails && !hoarding.priceDetails.hasError ? hoarding.priceDetails : null;

  // Gallery images
  const galleryImages: string[] = [];
  if (detail?.media_files?.length) {
    detail.media_files.forEach((f) => galleryImages.push(f.file));
  }
  if (detail?.media?.image) galleryImages.push(detail.media.image);
  if (galleryImages.length === 0 && typeof hoarding.image === 'string' && hoarding.image) {
    galleryImages.push(hoarding.image);
  }

  // Current selected duration
  const selectedDuration = durationPricing.find(d => d.days === selectedDurationDays);

  // Calculate pricing based on selected duration
  const calculatePricing = () => {
    if (!price) return null;
    
    let finalPrice = { ...price };
    
    // If a different duration is selected, recalculate
    if (selectedDurationDays && selectedDurationDays !== price.example_days && selectedDuration) {
      const discountPerc = parseFloat(selectedDuration.discount_percentage);
      const baseRentalTotal = price.base_rental * selectedDurationDays;
      const subTotal = baseRentalTotal + price.printing_total + price.installation + price.maintenance;
      const discount = (subTotal * discountPerc) / 100;
      const afterDiscount = subTotal - discount;
      const taxAmount = (afterDiscount * price.tax_percentage) / 100;
      const grandTotal = afterDiscount + taxAmount;
      
      finalPrice = {
        ...price,
        example_days: selectedDurationDays,
        base_rental_total: baseRentalTotal,
        discount_percentage: discountPerc,
        discount: discount,
        sub_total: subTotal,
        tax_amount: taxAmount,
        grand_total: grandTotal,
      };
    }
    
    return finalPrice;
  };

  const calculatedPrice = calculatePricing();

  // Navigation handlers
  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  // Get upsell message
  const getUpsellMessage = () => {
    if (!selectedDurationDays) return null;
    
    const currentIndex = durationPricing.findIndex(d => d.days === selectedDurationDays);
    if (currentIndex === -1 || currentIndex === durationPricing.length - 1) {
      return "You've unlocked the best price! 🎉";
    }
    
    const nextTier = durationPricing[currentIndex + 1];
    const nextDiscount = parseFloat(nextTier.discount_percentage);
    const currentDiscount = parseFloat(durationPricing[currentIndex].discount_percentage);
    const savingsIncrease = nextDiscount - currentDiscount;
    
    // Calculate actual savings amount
    if (price) {
      const baseAmount = price.base_rental * nextTier.days + price.printing_total + price.installation + price.maintenance;
      const additionalSavings = (baseAmount * savingsIncrease) / 100;
      const daysLabel = nextTier.days >= 365 ? '1 Year' : nextTier.days >= 30 ? `${Math.round(nextTier.days / 30)} Months` : `${nextTier.days} Days`;
      return `Save ₹${Math.round(additionalSavings).toLocaleString('en-IN')} more with ${daysLabel} (${nextDiscount}% OFF)`;
    }
    
    return null;
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'location', label: 'Location' },
    { id: 'owner-profile', label: 'Owner Profile' },
    { id: 'reviews', label: 'Reviews' },
  ];

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
       className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"

      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed top-0 right-0 bottom-0 w-full max-w-[1100px] bg-white z-[70] shadow-2xl overflow-hidden flex flex-col lg:flex-row"
      >
        {/* ─── Left Panel ─── */}
        <div className="flex-1 min-w-0 overflow-y-auto border-b lg:border-b-0 lg:border-r border-gray-200">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 mb-1">
                  Billboard ID: #{hoarding.id.slice(0, 8).toUpperCase()}
                </p>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {detail?.name || hoarding.name}
                </h2>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-gray-400" />
                  <span className="line-clamp-2">
                    {loc ? `${loc.address_1}, ${loc.area}, ${loc.city.name}` : hoarding.location}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={cn(
                  "hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold rounded-full border",
                  hoarding.available
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                )}>
                  {detail?.current_status || hoarding.status}
                </span>
                <button
                  onClick={() => setIsSaved(!isSaved)}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    isSaved ? "text-red-500 bg-red-50" : "text-gray-400 hover:bg-gray-100"
                  )}
                >
                  <Heart className={cn("w-5 h-5", isSaved && "fill-current")} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                  <Share2 className="w-5 h-5" />
                </button>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 lg:p-6">
            {loadingDetail ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Loading details...</p>
                </div>
              </div>
            ) : (
              <>
                {/* Image Gallery */}
                {galleryImages.length > 0 ? (
                  <div className="mb-6">
                    <div className="relative aspect-video lg:aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100 group mb-4">
                      <Image
                        src={galleryImages[currentImageIndex]}
                        alt={hoarding.name}
                        fill
                        className="object-cover"
                        priority
                      />
                      
                      {/* AR View Button */}
                      <button className="absolute top-4 right-4 px-4 py-2 bg-white/95 backdrop-blur-sm hover:bg-white text-gray-900 rounded-xl flex items-center gap-2 transition-all shadow-lg text-sm font-medium">
                        <Eye className="w-4 h-4" />
                        AR View
                      </button>

                      {/* Image Navigation */}
                      {galleryImages.length > 1 && (
                        <>
                          <button
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 bg-white/95 backdrop-blur-sm hover:bg-white text-gray-900 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 bg-white/95 backdrop-blur-sm hover:bg-white text-gray-900 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white text-xs font-medium rounded-full border border-white/10">
                            {currentImageIndex + 1} / {galleryImages.length}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Thumbnails */}
                    {galleryImages.length > 1 && (
                      <div className="flex justify-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {galleryImages.map((img, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentImageIndex(idx)}
                            className={cn(
                              "relative w-20 h-14 lg:w-24 lg:h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all",
                              currentImageIndex === idx
                                ? "border-blue-500 ring-2 ring-blue-200 opacity-100"
                                : "border-transparent opacity-60 hover:opacity-100"
                            )}
                          >
                            <Image src={img} alt="" fill className="object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full aspect-video rounded-2xl bg-gray-100 flex items-center justify-center mb-6">
                    <Eye className="w-12 h-12 text-gray-300" />
                  </div>
                )}

                {/* Quick Stats Bar */}
                <div className="flex items-center justify-between gap-4 py-4 px-4 bg-gray-50 border-y border-gray-200 mb-6 -mx-4 lg:-mx-6">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Daily Rate</div>
                    <div className="text-lg font-bold text-gray-900">
                      {hoarding.price > 0 ? `${formatCurrency(hoarding.price)}/day` : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Impressions</div>
                    <div className="text-lg font-bold text-gray-900">
                      {loc?.daily_impression ? formatImpression(loc.daily_impression) : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Type</div>
                    <div className="text-lg font-bold text-gray-900">
                      {hoardDetails?.lighting_type || hoarding.litType || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Size</div>
                    <div className="text-lg font-bold text-gray-900">{hoarding.size || '—'}</div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-6 -mx-4 lg:-mx-6 px-4 lg:px-6">
                  <div className="flex gap-6 overflow-x-auto scrollbar-hide">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setSelectedTab(tab.id)}
                        className={cn(
                          "px-1 py-3 text-base font-medium whitespace-nowrap transition-colors relative",
                          selectedTab === tab.id
                            ? "text-blue-600"
                            : "text-gray-600 hover:text-gray-900"
                        )}
                      >
                        {tab.label}
                        {selectedTab === tab.id && (
                          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab Content */}
                <div className="pb-6">
                  {selectedTab === 'overview' && (
                    <div className="space-y-8">
                      {/* Location */}
                      <div className="flex items-start gap-3 text-gray-600">
                        <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-base font-medium text-gray-900 mb-1">
                            {loc ? `${loc.address_1}, ${loc.area}, ${loc.city.name}, ${loc.state.name}` : hoarding.location}
                          </div>
                          {loc?.landmark && (
                            <div className="text-sm text-gray-500">
                              Near: {loc.landmark}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Two Column Layout */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Specifications */}
                        <div className="bg-gray-50 rounded-xl p-5">
                          <h3 className="text-base font-semibold text-gray-900 mb-4">Specifications</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Dimensions</span>
                              <span className="text-sm font-semibold text-gray-900">{hoarding.size || '—'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">LIT Type</span>
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                {hoardDetails?.lighting_type || hoarding.litType || '—'}
                              </span>
                            </div>
                            {hoardDetails?.viewing_angle && (
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Orientation</span>
                                <span className="text-sm font-semibold text-gray-900">Horizontal</span>
                              </div>
                            )}
                            {hoardDetails?.height_from_ground && (
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Height</span>
                                <span className="text-sm font-semibold text-gray-900">{hoardDetails.height_from_ground} ft</span>
                              </div>
                            )}
                            {detail?.material_type?.name && (
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Material</span>
                                <span className="text-sm font-semibold text-gray-900">{detail.material_type.name}</span>
                              </div>
                            )}
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Condition</span>
                              <div className="flex items-center gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Visibility & Traffic */}
                        <div className="bg-blue-50 rounded-xl p-5">
                          <h3 className="text-base font-semibold text-gray-900 mb-4">Visibility & Traffic</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Daily Impressions</span>
                              <span className="text-sm font-semibold text-gray-900">
                                {loc?.daily_impression ? formatImpression(loc.daily_impression) : '—'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Traffic Density</span>
                              <span className="text-sm font-semibold text-gray-900 capitalize">
                                {loc?.traffic_density || '—'}
                              </span>
                            </div>
                            {hoardDetails?.viewing_angle && (
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Viewing Angle</span>
                                <span className="text-sm font-semibold text-gray-900">{hoardDetails.viewing_angle}°</span>
                              </div>
                            )}
                            {hoardDetails?.viewing_distance && (
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Visibility Distance</span>
                                <span className="text-sm font-semibold text-gray-900">{hoardDetails.viewing_distance}m</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedTab === 'location' && (
                    <div className="space-y-4">
                      <div className="bg-gray-100 rounded-2xl h-64 lg:h-80 flex items-center justify-center">
                        <div className="text-center text-gray-500">
                          <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                          <p className="font-semibold text-base mb-1">Interactive Map View</p>
                          {loc && (
                            <p className="text-sm">
                              Lat: {loc.latitude}, Lng: {loc.longitude}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {loc && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-sm text-gray-500 mb-1">City</p>
                            <p className="text-base font-semibold text-gray-900">{loc.city.name}</p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-sm text-gray-500 mb-1">State</p>
                            <p className="text-base font-semibold text-gray-900">{loc.state.name}</p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-sm text-gray-500 mb-1">Area Type</p>
                            <p className="text-base font-semibold text-gray-900">{loc.area_type.name}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedTab === 'owner-profile' && (
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                      <div className="flex items-start gap-4 mb-6">
                        {detail?.media?.image ? (
                          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600">
                            <Image 
                              src={detail.media.image} 
                              alt={detail.media.name} 
                              width={64} 
                              height={64} 
                              className="object-cover w-full h-full" 
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl flex-shrink-0 shadow-lg">
                            {hoarding.companyShort}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{detail?.media?.name || hoarding.company}</h3>
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded flex items-center gap-1">
                              ✓ Verified
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-semibold text-gray-900">4.5</span>
                              <span className="text-sm text-gray-500">(128 reviews)</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">Response time: &lt; 2 hours</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                          <Phone className="w-4 h-4" />
                          Call Now
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                          <MessageCircle className="w-4 h-4" />
                          Chat Now
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                          <Mail className="w-4 h-4" />
                          Email
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                          📱 WhatsApp
                        </button>
                      </div>

                      <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md">
                        View Agency Portfolio
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {selectedTab === 'reviews' && (
                    <div className="text-center py-12 text-gray-500">
                      <p className="text-base">No reviews yet</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ─── Right Panel — Pricing ─── */}
        <div className="w-full lg:w-[500px] flex-shrink-0 bg-gray-50 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Header */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Commercial Rate Cards</h2>
              <p className="text-sm text-gray-500">Real-time pricing & availability</p>
            </div>

            {loadingDetail ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : price ? (
              <>
                {/* Duration Savings */}
                {durationPricing.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                        <Clock className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Duration Savings</h3>
                        <p className="text-sm text-gray-500">Select a plan to apply discount</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-3 mb-6">
                      {durationPricing.map((dp, index) => {
                        const isActive = selectedDurationDays === dp.days;
                        const discount = parseFloat(dp.discount_percentage);
                        const daysLabel = dp.days >= 365 
                          ? '1 Year' 
                          : dp.days >= 30 
                          ? `${Math.round(dp.days / 30)} Month${dp.days >= 60 ? 's' : ''}` 
                          : `${dp.days} Days`;
                        
                        // Popular for 30 days, Best Value for highest discount
                        const isPopular = dp.days === 30;
                        const isBestValue = index === durationPricing.length - 1 && durationPricing.length > 1;
                        
                        return (
                          <button
                            key={dp.id}
                            onClick={() => setSelectedDurationDays(dp.days)}
                            className={cn(
                              "relative p-3 rounded-xl border-2 transition-all text-center flex flex-col items-center justify-center min-h-[100px]",
                              isActive
                                ? "border-blue-600 bg-blue-50"
                                : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/30"
                            )}
                          >
                            {isPopular && (
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                                Popular
                              </span>
                            )}
                            {isBestValue && (
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                                Best Value
                              </span>
                            )}
                            
                            <div className={cn(
                              "text-2xl font-bold mb-1",
                              isActive ? "text-blue-600" : "text-gray-900"
                            )}>
                              {discount}%
                            </div>
                            <div className="text-xs font-semibold text-gray-700 mb-0.5">
                              {daysLabel}
                            </div>
                            <div className="text-[10px] text-gray-400">{dp.days} days</div>
                            {isActive && (
                              <Check className="w-4 h-4 text-blue-600 mt-1" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Plan Info */}
                    <div className="bg-gradient-to-br from-blue-50 to-sky-50 border border-blue-100 rounded-xl p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="text-sm text-blue-700 font-semibold mb-1">Selected Plan</div>
                          <div className="text-2xl font-bold text-blue-950">
                            {calculatedPrice?.example_days || price.example_days} Days
                          </div>
                        </div>
                        <div className="bg-white/80 p-2 rounded-lg">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                      </div>
                      {getUpsellMessage() && (
                        <>
                          <div className="border-t border-blue-200/50 my-3" />
                          <div className="flex items-start gap-2 text-sm text-blue-800 font-medium">
                            <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-600" />
                            <span>{getUpsellMessage()}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Cost Summary */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-5">
                    <Wallet className="w-5 h-5 text-gray-400" />
                    <h3 className="text-lg font-bold text-gray-900">Cost Summary</h3>
                  </div>

                  {/* Campaign Duration Dropdown */}
                  <div className="mb-5">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Campaign Duration</label>
                    <div className="relative">
                      <select
                        value={selectedDurationDays || price.example_days}
                        onChange={(e) => setSelectedDurationDays(Number(e.target.value))}
                        className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-900 text-base font-medium rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                      >
                        {durationPricing.map((dp) => {
                          const label = dp.days >= 365 
                            ? `1 Year - ${parseFloat(dp.discount_percentage)}% OFF` 
                            : dp.days >= 30 
                            ? `${Math.round(dp.days / 30)} Month${dp.days >= 60 ? 's' : ''} - ${parseFloat(dp.discount_percentage)}% OFF`
                            : `${dp.days} Days`;
                          return (
                            <option key={dp.id} value={dp.days}>
                              {dp.days} Days ({label})
                            </option>
                          );
                        })}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Cost Breakdown */}
                  <div className="space-y-3 mb-5">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Base Cost ({calculatedPrice?.example_days || price.example_days} days)
                      </span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(calculatedPrice?.base_rental_total || price.base_rental_total)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Printing & Production</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(price.printing_total)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Installation & Mounting</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(price.installation)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Maintenance</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(price.maintenance)}</span>
                    </div>
                    
                    {(calculatedPrice?.discount || 0) > 0 && (
                      <div className="flex justify-between items-center text-sm bg-green-50 px-3 py-2 rounded-lg border border-green-100">
                        <span className="text-green-700 font-semibold flex items-center gap-1">
                          <Zap className="w-4 h-4 fill-green-600" />
                          Duration Savings ({calculatedPrice?.discount_percentage || 0}%)
                        </span>
                        <span className="text-green-700 font-bold">
                          -{formatCurrency(calculatedPrice?.discount || 0)}
                        </span>
                      </div>
                    )}
                    
                    <div className="border-t border-gray-200 pt-3 flex justify-between text-sm">
                      <span className="text-gray-600">GST ({price.tax_percentage}%)</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(calculatedPrice?.tax_amount || price.tax_amount)}
                      </span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-base font-semibold text-gray-700">Total Campaign Cost</span>
                      <span className="bg-green-100 text-green-700 text-[11px] font-bold px-2 py-1 rounded-full border border-green-200 flex items-center gap-1">
                        ✓ All Inclusive
                      </span>
                    </div>
                    <div className="mb-3">
                      {(calculatedPrice?.discount || 0) > 0 && (
                        <div className="text-lg text-gray-400 line-through mb-1">
                          {formatCurrency((calculatedPrice?.grand_total || 0) + (calculatedPrice?.discount || 0))}
                        </div>
                      )}
                      <div className="text-4xl font-extrabold text-gray-900">
                        {formatCurrency(calculatedPrice?.grand_total || price.grand_total)}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 border-t border-gray-200 pt-3">
                      <span>Includes {price.tax_percentage}% GST</span>
                      <span>Includes Production & Install</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-gray-400 hover:bg-white transition-all flex items-center justify-center gap-2 text-sm">
                    <Wallet className="w-4 h-4" />
                    Add to Budget List
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button className="py-3 border-2 border-blue-200 text-blue-600 bg-blue-50 rounded-xl font-semibold hover:bg-blue-100 transition-colors text-sm">
                      + Add to Campaign
                    </button>
                    <button className="py-3 border border-gray-200 text-gray-700 bg-white rounded-xl font-semibold hover:bg-gray-50 transition-colors text-sm">
                      Custom Quote
                    </button>
                  </div>

                  <button
                    onClick={async () => {
                      setAddingToCart(true);
                      await addBillboardToCart(hoarding.id, hoarding.name);
                      setAddingToCart(false);
                    }}
                    disabled={addingToCart || cartLoading || isInCart}
                    className={cn(
                      "w-full py-4 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 shadow-lg",
                      isInCart
                        ? "bg-green-600 text-white cursor-default"
                        : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]"
                    )}
                  >
                    {addingToCart ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Adding...
                      </>
                    ) : isInCart ? (
                      <>
                        <Check className="w-5 h-5" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5" />
                        Add to Cart
                      </>
                    )}
                  </button>

                  {/* Compare Widget */}
                  <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center justify-between">
                    <span className="text-sm text-gray-600 font-medium">Need to compare?</span>
                    <button
                      onClick={() => onCompare?.(hoarding.id)}
                      className="px-4 py-2 bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                    >
                      Add to Compare
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
                <p className="text-base text-gray-600 mb-2">Pricing not available</p>
                <p className="text-sm text-gray-500">Contact agency for a custom quote</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
}
