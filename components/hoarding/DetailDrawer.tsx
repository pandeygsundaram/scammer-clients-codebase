import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Heart,
  Share2,
  Eye,
  MapPin,
  Star,
  Calendar,
  Clock,
  Phone,
  Mail,
  MessageCircle,
  ChevronRight,
  FileText,
  ShoppingCart,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Hoarding } from '@/types';
import { StaticImageData } from 'next/image';
import Image from 'next/image';

import hoarding2 from '@/public/hoarding/hoarding-2.jpg';
import hoarding3 from '@/public/hoarding/hoarding-3.jpg';

interface DetailDrawerProps {
  hoarding: Hoarding;
  onClose: () => void;
}

const durationOptions = [
  { days: '30', months: '1 Month', discount: '0%', label: 'Popular' },
  { days: '60', months: '2 Months', discount: '10%' },
  { days: '180', months: '6 Months', discount: '20%' },
  { days: '365', months: '1 Year', discount: '30%', label: 'Best Value' },
];

// Helper function to get image src
const getImageSrc = (image: string | StaticImageData): string => {
  return typeof image === 'string' ? image : image.src;
};

export function DetailDrawer({ hoarding, onClose }: DetailDrawerProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedDuration, setSelectedDuration] = useState('30');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const galleryImages = [hoarding.image, hoarding2, hoarding3];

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
        {/* Left Panel - Images & Details */}
        <div className="flex-1 min-w-0 overflow-y-auto p-4 lg:p-8 border-b lg:border-b-0 lg:border-r border-border">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1 min-w-0 pr-4">
              <p className="text-sm text-muted-foreground mb-1">
                Hoarding ID: #{hoarding.id}
              </p>
              <h2 className="text-xl lg:text-2xl font-bold text-foreground">{hoarding.name}</h2>
              <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {hoarding.location}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="hidden sm:inline-flex px-3 py-1 bg-success-light text-success text-sm font-medium rounded-full border border-success/20">
                Available
              </span>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                <Heart className="w-5 h-5 text-muted-foreground" />
              </button>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                <Share2 className="w-5 h-5 text-muted-foreground" />
              </button>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Image Gallery */}
          <div className="relative mb-4 rounded-xl overflow-hidden">
            <div className="w-full aspect-video lg:aspect-[16/10] relative">
              <Image
                src={galleryImages[currentImageIndex]}
                alt={hoarding.name}
                fill
                className="object-cover"
                priority
              />
            </div>
            <button className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg text-sm font-medium shadow-lg">
              <Eye className="w-4 h-4" />
              AR View
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-foreground/70 text-primary-foreground rounded-full text-sm">
              {currentImageIndex + 1} / {galleryImages.length}
            </div>
          </div>

          {/* Thumbnails */}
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
                <Image 
                  src={img} 
                  alt="" 
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs lg:text-sm text-muted-foreground mb-1">Daily Rate</p>
              <p className="text-base lg:text-xl font-bold text-foreground">₹{hoarding.price.toLocaleString()}/day</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs lg:text-sm text-muted-foreground mb-1">Impressions</p>
              <p className="text-base lg:text-xl font-bold text-foreground">250,000</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs lg:text-sm text-muted-foreground mb-1">Type</p>
              <p className="text-base lg:text-xl font-bold text-foreground">{hoarding.litType}</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs lg:text-sm text-muted-foreground mb-1">Size</p>
              <p className="text-base lg:text-xl font-bold text-foreground">{hoarding.size}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border mb-6 overflow-x-auto scrollbar-hide">
            {['Overview', 'Location', 'Owner Profile', 'Reviews'].map((tab) => (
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
                <h4 className="font-semibold text-foreground mb-2">About this Hoarding</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Premium hoarding located at one of Mumbai&apos;s busiest commercial corridors. 
                  This strategic location offers maximum visibility with high footfall and 
                  vehicular traffic throughout the day. The hoarding is equipped with 
                  professional-grade lighting for 24/7 visibility.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-foreground mb-3">Key Features</h4>
                <div className="grid grid-cols-2 gap-3">
                  {['Back LIT Illumination', 'High Traffic Zone', 'Premium Location', '24/7 Visibility', 'Weather Resistant', 'Easy Installation'].map((feature) => (
                    <div key={feature} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" />
                      <span className="text-sm text-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'location' && (
            <div className="flex flex-col items-center justify-center py-8 bg-muted rounded-xl">
              <MapPin className="w-16 h-16 text-muted-foreground mb-4" />
              <h4 className="font-semibold text-foreground mb-2">Interactive Map</h4>
              <p className="text-sm text-muted-foreground">Lat: 19.0596, Lng: 72.8295</p>
              <div className="grid grid-cols-3 gap-4 mt-6 w-full px-6">
                <div className="bg-card rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">City</p>
                  <p className="font-semibold text-foreground">Mumbai</p>
                </div>
                <div className="bg-card rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">State</p>
                  <p className="font-semibold text-foreground">Maharashtra</p>
                </div>
                <div className="bg-card rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">Area Type</p>
                  <p className="font-semibold text-foreground">Commercial Hub</p>
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'owner-profile' && (
            <div className="bg-muted rounded-xl p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/60 to-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {hoarding.companyShort}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{hoarding.company}</h3>
                    <span className="px-2 py-0.5 bg-success-light text-success text-xs font-medium rounded border border-success/20 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Verified
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="w-4 h-4 fill-warning text-warning" />
                    <span className="text-sm font-medium text-foreground">{hoarding.rating}</span>
                    <span className="text-sm text-muted-foreground">(128 reviews)</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Response time: &lt; 2 hours</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                  <Phone className="w-4 h-4" />
                  Call Now
                </button>
                <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Chat Now
                </button>
                <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                  <Mail className="w-4 h-4" />
                  Email
                </button>
                <button className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg text-sm font-medium hover:bg-card transition-colors">
                  📱 WhatsApp
                </button>
              </div>

              <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">
                View Agency Portfolio
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {selectedTab === 'reviews' && (
            <div className="text-center py-12">
              <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No reviews yet</p>
            </div>
          )}
        </div>

        {/* Right Panel - Pricing */}
        <div className="w-full lg:w-[400px] xl:w-[420px] flex-shrink-0 bg-background p-4 lg:p-6 overflow-y-auto">
          <h3 className="text-lg lg:text-xl font-bold text-foreground mb-2">Commercial Rate Cards</h3>
          <p className="text-sm text-muted-foreground mb-4 lg:mb-6">Real-time pricing & availability</p>

          {/* Duration Savings */}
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

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {durationOptions.map((option) => (
                <button
                  key={option.days}
                  onClick={() => setSelectedDuration(option.days)}
                  className={cn(
                    "relative p-2 lg:p-3 rounded-lg border-2 transition-all text-center",
                    selectedDuration === option.days
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/30"
                  )}
                >
                  {option.label && (
                    <span className={cn(
                      "absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 lg:px-2 py-0.5 text-[9px] lg:text-[10px] font-bold rounded whitespace-nowrap",
                      option.label === 'Popular' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-success text-success-foreground"
                    )}>
                      {option.label}
                    </span>
                  )}
                  <p className="text-base lg:text-lg font-bold text-foreground">{option.discount}</p>
                  <p className="text-[10px] lg:text-xs text-foreground font-medium">{option.months}</p>
                  <p className="text-[9px] lg:text-[10px] text-muted-foreground">{option.days} days</p>
                  {selectedDuration === option.days && (
                    <Check className="w-3 h-3 lg:w-4 lg:h-4 text-primary absolute bottom-1 right-1 lg:bottom-2 lg:right-2" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Plan */}
          <div className="bg-card rounded-xl p-4 mb-4 border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-primary font-medium">Selected Plan</span>
              <Calendar className="w-4 h-4 text-primary" />
            </div>
            <p className="text-xl lg:text-2xl font-bold text-foreground mb-2">30 Days</p>
            <p className="text-xs lg:text-sm text-primary flex items-center gap-1">
              💡 Save ₹34,500 more with 60 days (10% OFF...)
            </p>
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
                <span className="text-sm text-foreground">30 Days (Standard)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Base Cost (30 days)</span>
                <span className="text-sm font-medium text-foreground">₹150,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Printing & Production</span>
                <span className="text-sm font-medium text-foreground">₹25,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Installation & Mounting</span>
                <span className="text-sm font-medium text-foreground">₹15,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Maintenance</span>
                <span className="text-sm font-medium text-foreground">₹5,000</span>
              </div>
              <div className="border-t border-dashed border-border pt-3 flex justify-between">
                <span className="text-sm text-muted-foreground">GST (18%)</span>
                <span className="text-sm font-medium text-foreground">₹35,100</span>
              </div>
            </div>

            <div className="bg-muted rounded-lg p-3 lg:p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-sm font-medium text-foreground">Total Campaign Cost</p>
                <span className="px-2 py-0.5 bg-success-light text-success text-[10px] lg:text-xs font-medium rounded border border-success/20 flex items-center gap-1 flex-shrink-0">
                  <Check className="w-3 h-3" />
                  All Inclusive
                </span>
              </div>
              <p className="text-2xl lg:text-3xl font-bold text-foreground mb-1">₹195,000</p>
              <div className="flex flex-wrap gap-2 lg:gap-3">
                <span className="text-[10px] lg:text-xs text-muted-foreground">Includes 18% GST</span>
                <span className="text-[10px] lg:text-xs text-muted-foreground">Includes Production & Install</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button className="w-full px-4 py-3 border-2 border-dashed border-border rounded-lg text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              Add to Budget List
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button className="px-4 py-3 border border-primary text-primary rounded-lg text-sm font-medium hover:bg-primary/5 transition-colors">
                + Add to Campaign
              </button>
              <button className="px-4 py-3 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors">
                Custom Quote
              </button>
            </div>

            <button className="w-full px-4 py-4 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </button>

            <div className="flex items-center justify-between px-4 py-3 bg-muted rounded-lg">
              <span className="text-sm text-muted-foreground">Need to compare?</span>
              <button className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                Add to Compare
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}