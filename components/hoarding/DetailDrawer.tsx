// components/hoarding/DetailDrawer.tsx

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  X, Heart, Share2, Eye, MapPin, Calendar, Clock,
  Phone, Mail, MessageCircle, ChevronRight, FileText,
  ShoppingCart, Check, Loader2, Star, Zap, Ruler, Wind,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProducerHoardingUI } from '@/types/hoarding-producer';
import { hoardingProducerAPI, ProducerHoardingDetail } from '@/lib/api/hoardingProducer';
import { useCart } from '@/contexts/CartContext';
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

  const { addBillboardToCart, isBillboardInCart, isLoading: cartLoading } = useCart();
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
      // Backend may 500 if billboard has no pricing/duration configured
      // Fall back to listing data — we can still show card info
      console.warn('Detail API failed, using listing data as fallback:', error);
      setDetail(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Derived data — fallback to listing prop when detail API failed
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

  // Current selected duration label
  const selectedDuration = durationPricing.find(d => d.days === selectedDurationDays);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/50 z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed top-0 right-0 bottom-0 w-full max-w-[1100px] bg-card z-50 shadow-2xl overflow-hidden flex flex-col lg:flex-row"
      >
        {/* ─── Left Panel ─── */}
        <div className="flex-1 min-w-0 overflow-y-auto p-4 lg:p-8 border-b lg:border-b-0 lg:border-r border-border">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1 min-w-0 pr-4">
              <p className="text-sm text-muted-foreground mb-1">
                Billboard ID: #{hoarding.id.slice(0, 8).toUpperCase()}
              </p>
              <h2 className="text-xl lg:text-2xl font-bold text-foreground">{detail?.name || hoarding.name}</h2>
              <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {loc ? `${loc.address_1}, ${loc.area}, ${loc.city.name}` : hoarding.location}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={cn(
                "hidden sm:inline-flex px-3 py-1 text-sm font-medium rounded-full border",
                hoarding.available
                  ? "bg-success-light text-success border-success/20"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              )}>
                {detail?.current_status || hoarding.status}
              </span>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                <Heart className="w-5 h-5 text-muted-foreground" />
              </button>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                <Share2 className="w-5 h-5 text-muted-foreground" />
              </button>
              <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Loading */}
          {loadingDetail && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {!loadingDetail && (
            <>
              {/* Image Gallery */}
              {galleryImages.length > 0 ? (
                <>
                  <div className="relative mb-4 rounded-xl overflow-hidden">
                    <div className="w-full aspect-video lg:aspect-[16/10] relative bg-muted">
                      <Image
                        src={galleryImages[currentImageIndex]}
                        alt={hoarding.name}
                        fill
                        className="object-cover"
                        priority
                      />
                    </div>
                    <button className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg text-sm font-medium shadow-lg">
                      <Eye className="w-4 h-4" /> AR View
                    </button>
                    {galleryImages.length > 1 && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-foreground/70 text-primary-foreground rounded-full text-sm">
                        {currentImageIndex + 1} / {galleryImages.length}
                      </div>
                    )}
                  </div>

                  {galleryImages.length > 1 && (
                    <div className="flex justify-center gap-3 mb-8">
                      {galleryImages.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={cn(
                            "w-24 h-18 lg:w-28 lg:h-20 rounded-lg overflow-hidden border-2 transition-all relative",
                            currentImageIndex === idx
                              ? "border-primary ring-2 ring-primary/30"
                              : "border-transparent opacity-70 hover:opacity-100"
                          )}
                        >
                          <Image src={img} alt="" fill className="object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full aspect-video rounded-xl bg-muted flex items-center justify-center mb-8">
                  <Eye className="w-12 h-12 text-muted-foreground/30" />
                </div>
              )}

              {/* Stats Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-xs lg:text-sm text-muted-foreground mb-1">Daily Rate</p>
                  <p className="text-base lg:text-xl font-bold text-foreground">
                    {hoarding.price > 0 ? `${formatCurrency(hoarding.price)}/day` : '—'}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-xs lg:text-sm text-muted-foreground mb-1">Impressions</p>
                  <p className="text-base lg:text-xl font-bold text-foreground">
                    {loc?.daily_impression ? formatImpression(loc.daily_impression) + '/day' : '—'}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-xs lg:text-sm text-muted-foreground mb-1">Type</p>
                  <p className="text-base lg:text-xl font-bold text-foreground">
                    {hoardDetails?.lighting_type || hoarding.litType || '—'}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-xs lg:text-sm text-muted-foreground mb-1">Size</p>
                  <p className="text-base lg:text-xl font-bold text-foreground">{hoarding.size || '—'}</p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-border mb-6 overflow-x-auto scrollbar-hide">
                {['Overview', 'Location', 'Owner Profile', 'Specifications'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSelectedTab(tab.toLowerCase().replace(' ', '-'))}
                    className={cn(
                      "px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                      selectedTab === tab.toLowerCase().replace(' ', '-')
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {selectedTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">About this Billboard</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {detail?.description || hoarding.description || 'No description provided.'}
                    </p>
                  </div>

                  {specialFeatures.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-foreground mb-3">Special Features</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {specialFeatures.map((f) => (
                          <div key={f.id} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-success" />
                            <span className="text-sm text-foreground">{f.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Traffic & Impressions */}
                  {loc && (
                    <div>
                      <h4 className="font-semibold text-foreground mb-3">Traffic & Visibility</h4>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-[10px] text-muted-foreground">Daily</p>
                          <p className="text-sm font-semibold">{formatImpression(loc.daily_impression)}</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-[10px] text-muted-foreground">Monthly</p>
                          <p className="text-sm font-semibold">{formatImpression(loc.monthly_impression)}</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-[10px] text-muted-foreground">Yearly</p>
                          <p className="text-sm font-semibold">{formatImpression(loc.yearly_impression)}</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-[10px] text-muted-foreground">Traffic Density</p>
                          <p className="text-sm font-semibold capitalize">{loc.traffic_density}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedTab === 'location' && (
                <div className="flex flex-col items-center justify-center py-8 bg-muted rounded-xl">
                  <MapPin className="w-16 h-16 text-muted-foreground mb-4" />
                  <h4 className="font-semibold text-foreground mb-2">Location Details</h4>
                  {loc ? (
                    <>
                      <p className="text-sm text-muted-foreground mb-1">{loc.address_1}{loc.address_2 ? `, ${loc.address_2}` : ''}</p>
                      <p className="text-sm text-muted-foreground">Lat: {loc.latitude}, Lng: {loc.longitude}</p>
                      <div className="grid grid-cols-3 gap-4 mt-6 w-full px-6">
                        <div className="bg-card rounded-lg p-4">
                          <p className="text-xs text-muted-foreground">City</p>
                          <p className="font-semibold text-foreground">{loc.city.name}</p>
                        </div>
                        <div className="bg-card rounded-lg p-4">
                          <p className="text-xs text-muted-foreground">State</p>
                          <p className="font-semibold text-foreground">{loc.state.name}</p>
                        </div>
                        <div className="bg-card rounded-lg p-4">
                          <p className="text-xs text-muted-foreground">Area Type</p>
                          <p className="font-semibold text-foreground">{loc.area_type.name}</p>
                        </div>
                      </div>
                      {loc.landmark && (
                        <p className="text-sm text-muted-foreground mt-4">Landmark: {loc.landmark}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Location details not available</p>
                  )}
                </div>
              )}

              {selectedTab === 'owner-profile' && (
                <div className="bg-muted rounded-xl p-6">
                  <div className="flex items-center gap-4 mb-6">
                    {detail?.media?.image ? (
                      <div className="w-16 h-16 rounded-xl overflow-hidden">
                        <Image src={detail.media.image} alt={detail.media.name} width={64} height={64} className="object-cover w-full h-full" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/60 to-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                        {hoarding.companyShort}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{detail?.media?.name || hoarding.company}</h3>
                        <span className="px-2 py-0.5 bg-success-light text-success text-xs font-medium rounded border border-success/20 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Verified
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Response time: &lt; 2 hours</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                      <Phone className="w-4 h-4" /> Call Now
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                      <MessageCircle className="w-4 h-4" /> Chat Now
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                      <Mail className="w-4 h-4" /> Email
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                      📱 WhatsApp
                    </button>
                  </div>

                  <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">
                    View Agency Portfolio <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {selectedTab === 'specifications' && (
                <div className="space-y-6">
                  {/* Physical Specs */}
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Physical Specifications</h4>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        { label: 'Width', value: detail?.width ? `${detail.width} ft` : '—' },
                        { label: 'Height', value: detail?.height ? `${detail.height} ft` : '—' },
                        { label: 'Total Area', value: detail?.total_area ? `${detail.total_area} sq ft` : '—' },
                        { label: 'Material', value: detail?.material_type?.name || '—' },
                        { label: 'Frame Type', value: detail?.frame_type?.name || '—' },
                      ].map((item) => (
                        <div key={item.label} className="bg-muted/50 rounded-lg p-3">
                          <p className="text-[10px] text-muted-foreground">{item.label}</p>
                          <p className="text-sm font-semibold text-foreground">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hoarding Details */}
                  {hoardDetails && (
                    <div>
                      <h4 className="font-semibold text-foreground mb-3">Hoarding Details</h4>
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                        {[
                          { label: 'Lighting Type', value: hoardDetails.lighting_type },
                          { label: 'Hoarding Type', value: hoardDetails.hoarding_type },
                          { label: 'Light Type', value: hoardDetails.light_type },
                          { label: 'Height from Ground', value: hoardDetails.height_from_ground ? `${hoardDetails.height_from_ground} ft` : '—' },
                          { label: 'Viewing Distance', value: hoardDetails.viewing_distance ? `${hoardDetails.viewing_distance} m` : '—' },
                          { label: 'Viewing Angle', value: hoardDetails.viewing_angle || '—' },
                        ].map((item) => (
                          <div key={item.label} className="bg-muted/50 rounded-lg p-3">
                            <p className="text-[10px] text-muted-foreground">{item.label}</p>
                            <p className="text-sm font-semibold text-foreground capitalize">{item.value || '—'}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* ─── Right Panel — Pricing ─── */}
        <div className="w-full lg:w-[400px] xl:w-[420px] flex-shrink-0 bg-background p-4 lg:p-6 overflow-y-auto">
          <h3 className="text-lg lg:text-xl font-bold text-foreground mb-2">Commercial Rate Cards</h3>
          <p className="text-sm text-muted-foreground mb-4 lg:mb-6">Real-time pricing & availability</p>

          {loadingDetail ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : price ? (
            <>
              {/* Duration Savings */}
              {durationPricing.length > 0 && (
                <div className="bg-card rounded-xl p-4 mb-4 border border-border">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-foreground">Duration Savings</h4>
                      <p className="text-xs text-muted-foreground">Select a plan to apply discount</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                    {durationPricing.map((dp) => (
                      <button
                        key={dp.id}
                        onClick={() => setSelectedDurationDays(dp.days)}
                        className={cn(
                          "relative p-2 lg:p-3 rounded-lg border-2 transition-all text-center",
                          selectedDurationDays === dp.days
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-muted-foreground/30"
                        )}
                      >
                        <p className="text-base lg:text-lg font-bold text-foreground">{parseFloat(dp.discount_percentage)}%</p>
                        <p className="text-[10px] lg:text-xs text-foreground font-medium">
                          {dp.days >= 30 ? `${Math.round(dp.days / 30)} Month${dp.days >= 60 ? 's' : ''}` : `${dp.days} Days`}
                        </p>
                        <p className="text-[9px] lg:text-[10px] text-muted-foreground">{dp.days} days</p>
                        {selectedDurationDays === dp.days && (
                          <Check className="w-3 h-3 lg:w-4 lg:h-4 text-primary absolute bottom-1 right-1 lg:bottom-2 lg:right-2" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Plan */}
              <div className="bg-card rounded-xl p-4 mb-4 border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-primary font-medium">Selected Plan</span>
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                <p className="text-xl lg:text-2xl font-bold text-foreground mb-2">
                  {price.example_days} Days
                </p>
                {selectedDuration && parseFloat(selectedDuration.discount_percentage) > 0 && (
                  <p className="text-xs lg:text-sm text-primary flex items-center gap-1">
                    💡 {parseFloat(selectedDuration.discount_percentage)}% discount applied for {selectedDuration.days} days
                  </p>
                )}
              </div>

              {/* Cost Summary */}
              <div className="bg-card rounded-xl p-4 mb-4 border border-border">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                  <h4 className="font-semibold text-foreground">Cost Summary</h4>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Campaign Duration</span>
                    <span className="text-sm text-foreground">{price.example_days} Days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Base Rental ({price.example_days} days)</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(price.base_rental_total)}</span>
                  </div>
                  {price.discount > 0 && (
                    <div className="flex justify-between text-success">
                      <span className="text-sm">Discount ({price.discount_percentage}%)</span>
                      <span className="text-sm font-medium">-{formatCurrency(price.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Printing & Production</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(price.printing_total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Installation & Mounting</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(price.installation)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Maintenance</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(price.maintenance)}</span>
                  </div>
                  <div className="border-t border-dashed border-border pt-3 flex justify-between">
                    <span className="text-sm text-muted-foreground">Subtotal</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(price.sub_total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">GST ({price.tax_percentage}%)</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(price.tax_amount)}</span>
                  </div>
                </div>

                <div className="bg-muted rounded-lg p-3 lg:p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm font-medium text-foreground">Total Campaign Cost</p>
                    <span className="px-2 py-0.5 bg-success-light text-success text-[10px] lg:text-xs font-medium rounded border border-success/20 flex items-center gap-1 flex-shrink-0">
                      <Check className="w-3 h-3" /> All Inclusive
                    </span>
                  </div>
                  <p className="text-2xl lg:text-3xl font-bold text-foreground mb-1">{formatCurrency(price.grand_total)}</p>
                  <div className="flex flex-wrap gap-2 lg:gap-3">
                    <span className="text-[10px] lg:text-xs text-muted-foreground">Includes {price.tax_percentage}% GST</span>
                    <span className="text-[10px] lg:text-xs text-muted-foreground">Includes Production & Install</span>
                  </div>
                </div>
              </div>
            </>
          ) : fallbackPrice ? (
            <>
              {/* Listing-level pricing fallback (no duration details available) */}
              <div className="bg-card rounded-xl p-4 mb-4 border border-border">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                  <h4 className="font-semibold text-foreground">Estimated Cost</h4>
                </div>

                <div className="space-y-3 mb-4">
                  {fallbackPrice.exampleDays > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Duration</span>
                      <span className="text-sm text-foreground">{fallbackPrice.exampleDays} Days</span>
                    </div>
                  )}
                  {fallbackPrice.baseRentalTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Base Rental</span>
                      <span className="text-sm font-medium text-foreground">{formatCurrency(fallbackPrice.baseRentalTotal)}</span>
                    </div>
                  )}
                  {fallbackPrice.discount > 0 && (
                    <div className="flex justify-between text-success">
                      <span className="text-sm">Discount ({fallbackPrice.discountPercentage}%)</span>
                      <span className="text-sm font-medium">-{formatCurrency(fallbackPrice.discount)}</span>
                    </div>
                  )}
                  {fallbackPrice.printingTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Printing</span>
                      <span className="text-sm font-medium text-foreground">{formatCurrency(fallbackPrice.printingTotal)}</span>
                    </div>
                  )}
                  {fallbackPrice.installation > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Installation</span>
                      <span className="text-sm font-medium text-foreground">{formatCurrency(fallbackPrice.installation)}</span>
                    </div>
                  )}
                  {fallbackPrice.taxAmount > 0 && (
                    <div className="border-t border-dashed border-border pt-3 flex justify-between">
                      <span className="text-sm text-muted-foreground">GST ({fallbackPrice.taxPercentage}%)</span>
                      <span className="text-sm font-medium text-foreground">{formatCurrency(fallbackPrice.taxAmount)}</span>
                    </div>
                  )}
                </div>

                {fallbackPrice.grandTotal > 0 && (
                  <div className="bg-muted rounded-lg p-3 lg:p-4">
                    <p className="text-sm font-medium text-foreground mb-1">Grand Total</p>
                    <p className="text-2xl font-bold text-foreground">{formatCurrency(fallbackPrice.grandTotal)}</p>
                  </div>
                )}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                <p className="text-xs text-amber-700">Duration-based pricing is not yet configured for this billboard. Contact agency for exact rates.</p>
              </div>
            </>
          ) : (
            <div className="bg-card rounded-xl p-6 mb-4 border border-border text-center">
              <p className="text-sm text-muted-foreground">Pricing not available for this billboard.</p>
              <p className="text-xs text-muted-foreground mt-1">Contact agency for a custom quote.</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <button className="w-full px-4 py-3 border-2 border-dashed border-border rounded-lg text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" /> Add to Budget List
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button className="px-4 py-3 border border-primary text-primary rounded-lg text-sm font-medium hover:bg-primary/5 transition-colors">
                + Add to Campaign
              </button>
              <button className="px-4 py-3 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors">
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
                "w-full px-4 py-4 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2",
                isInCart
                  ? "bg-green-600 text-white cursor-default"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              {addingToCart ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Adding...</>
              ) : isInCart ? (
                <><Check className="w-5 h-5" /> Added to Cart</>
              ) : (
                <><ShoppingCart className="w-5 h-5" /> Add to Cart</>
              )}
            </button>

            <div className="flex items-center justify-between px-4 py-3 bg-muted rounded-lg">
              <span className="text-sm text-muted-foreground">Need to compare?</span>
              <button
                onClick={() => onCompare?.(hoarding.id)}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Add to Compare
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}