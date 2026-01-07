import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Star, Info, Clock, TrendingUp, Edit, Image } from 'lucide-react';
import { Billboard, BILLBOARD_STATUS_CONFIG } from '@/types/billboard';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface BillboardDetailsDrawerProps {
  billboard: Billboard | null;
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'overview' | 'specifications' | 'pricing' | 'analytics';

export function BillboardDetailsDrawer({ billboard, isOpen, onClose }: BillboardDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  if (!billboard) return null;

  const statusConfig = BILLBOARD_STATUS_CONFIG[billboard.status];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'specifications', label: 'Specifications' },
    { id: 'pricing', label: 'Pricing & Booking' },
    { id: 'analytics', label: 'Analytics' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Photo Gallery */}
            <div className="grid grid-cols-4 gap-3">
              <div className="col-span-3 aspect-[16/9] bg-billboard-placeholder rounded-lg relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-muted/50 to-muted" />
                <button className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-2 bg-card rounded-lg text-sm font-medium shadow-md">
                  <Image className="w-4 h-4" />
                  View All Photos
                </button>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex-1 bg-muted rounded-lg" />
                <div className="flex-1 bg-muted rounded-lg" />
                <div className="flex-1 bg-foreground rounded-lg flex items-center justify-center text-card font-medium">
                  +4
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Daily Impressions</p>
                <p className="text-xl font-bold text-foreground">{billboard.viewsPerDay}</p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Rating</p>
                <div className="flex items-center gap-1">
                  <p className="text-xl font-bold text-foreground">4.8</p>
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                </div>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Orders</p>
                <p className="text-xl font-bold text-foreground">24</p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Occupancy</p>
                <p className="text-xl font-bold text-foreground">75%</p>
              </div>
            </div>

            {/* About */}
            <div>
              <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground mb-3">
                <Info className="w-5 h-5" />
                About this Location
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Premium {billboard.litType.toLowerCase()} located in the heart of {billboard.city}. 
                High visibility area with significant footfall and vehicular traffic. 
                Ideal for brand awareness campaigns and product launches. 
                Surrounded by commercial complexes and retail outlets, ensuring maximum exposure to a diverse audience.
              </p>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">Features & Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {['24/7 Visibility', 'High Traffic', 'Illuminated', 'Maintenance Included', 'Traffic Signal', 'Commercial Hub'].map((feature) => (
                  <span key={feature} className="px-3 py-1.5 border border-border rounded-full text-sm text-foreground">
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );

      case 'specifications':
        return (
          <div className="space-y-6">
            {/* Technical Specs */}
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="p-4 bg-muted/30">
                <h3 className="font-semibold text-foreground">Technical Specifications</h3>
              </div>
              <div className="divide-y divide-border">
                {[
                  { label: 'Media Type', value: billboard.litType },
                  { label: 'Dimensions', value: billboard.size },
                  { label: 'Height from Ground', value: `${billboard.heightFromGround} ft` },
                  { label: 'Orientation', value: 'Landscape' },
                  { label: 'Lighting', value: billboard.litType.includes('LIT') ? 'Yes' : 'No' },
                  { label: 'Material', value: 'Flex / Vinyl' },
                ].map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between p-4">
                    <span className="text-muted-foreground">{spec.label}</span>
                    <span className="font-medium text-foreground">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Insights */}
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="p-4 bg-muted/30">
                <h3 className="font-semibold text-foreground">Location Insights</h3>
              </div>
              <div className="p-4">
                <div className="aspect-[16/9] bg-muted rounded-lg flex items-center justify-center">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-5 h-5" />
                    Map View Unavailable in Preview
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Latitude</p>
                    <p className="font-mono font-medium text-foreground">{billboard.latitude.toFixed(4)}° N</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Longitude</p>
                    <p className="font-mono font-medium text-foreground">{billboard.longitude.toFixed(4)}° E</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'pricing':
        return (
          <div className="space-y-6">
            {/* Pricing Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 border border-border rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Daily Rate</p>
                <p className="text-3xl font-bold text-foreground mt-2">₹{billboard.pricePerDay.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground mt-1">Excluding GST</p>
              </div>
              <div className="p-6 border-2 border-primary rounded-lg text-center relative">
                <span className="absolute top-3 right-3 px-2 py-1 bg-status-available text-primary-foreground text-xs font-medium rounded-full">
                  SAVE {billboard.discount}%
                </span>
                <p className="text-sm text-muted-foreground">Monthly Rate</p>
                <p className="text-3xl font-bold text-status-available mt-2">₹{billboard.pricePerMonth.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground mt-1">Billed Monthly</p>
              </div>
            </div>

            {/* Availability Calendar */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Upcoming Availability</h3>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-status-available" />
                    Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-status-booked" />
                    Booked
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-7 sm:grid-cols-13 gap-2">
                {Array.from({ length: 13 }, (_, i) => {
                  const day = 7 + i;
                  const isBooked = [10, 11, 12, 13, 14].includes(day);
                  return (
                    <div
                      key={i}
                      className={cn(
                        "text-center p-2 rounded-lg border",
                        isBooked ? "border-status-booked/30 bg-status-booked/10" : "border-border"
                      )}
                    >
                      <p className={cn(
                        "text-xs",
                        isBooked ? "text-status-booked" : "text-muted-foreground"
                      )}>
                        {['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'][i]}
                      </p>
                      <p className={cn(
                        "font-semibold",
                        isBooked ? "text-status-booked" : "text-foreground"
                      )}>
                        {day}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Booking Info */}
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold text-foreground">Minimum Booking Period</h4>
                  <p className="text-sm text-primary mt-1">
                    This inventory requires a minimum booking of 7 days. Discounts apply for bookings longer than 30 days.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            {/* Performance Summary */}
            <div className="border border-border rounded-lg p-6">
              <h3 className="font-semibold text-foreground mb-6">Performance Summary</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">Occupancy Rate (Year to Date)</span>
                    <span className="font-semibold text-foreground">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">Revenue Target</span>
                    <span className="font-semibold text-foreground">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>
            </div>

            {/* Revenue & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Total Revenue (LTM)</p>
                <p className="text-2xl font-bold text-foreground mt-2">₹18.5L</p>
                <div className="flex items-center gap-1 text-status-available text-sm mt-2">
                  <TrendingUp className="w-4 h-4" />
                  +12% vs last year
                </div>
              </div>
              <div className="p-6 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Avg. Booking Duration</p>
                <p className="text-2xl font-bold text-foreground mt-2">24 Days</p>
                <p className="text-sm text-muted-foreground mt-2">Industry avg: 18 days</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-card border-l border-border shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 sm:p-6 border-b border-border flex-shrink-0">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">{billboard.name}</h2>
                  <span className="px-2 py-1 bg-muted text-muted-foreground text-xs font-medium rounded-full">
                    #{billboard.code}
                  </span>
                  <span className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-medium",
                    statusConfig.bgClass,
                    statusConfig.textClass
                  )}>
                    {statusConfig.label}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-muted-foreground mt-2">
                  <MapPin className="w-4 h-4" />
                  {billboard.address}, {billboard.city}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-4 sm:px-6 border-b border-border flex-shrink-0 overflow-x-auto">
              <div className="flex gap-6 min-w-max">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                      activeTab === tab.id
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-t border-border flex-shrink-0 bg-card">
              <p className="text-sm">
                <span className="text-muted-foreground">Status: </span>
                <span className="text-status-available font-medium">Ready for Booking</span>
              </p>
              <div className="flex items-center gap-3">
                <button className="px-4 sm:px-6 py-2 sm:py-2.5 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Edit Details
                </button>
                <button className="px-4 sm:px-6 py-2 sm:py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                  Create Booking
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
