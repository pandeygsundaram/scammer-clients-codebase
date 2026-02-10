import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
          <div className="space-y-8">
            {/* Photo Gallery */}
            <div className="grid grid-cols-4 gap-4 h-64">
              <div className="col-span-3 bg-slate-200 rounded-lg relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <button className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg text-sm font-medium shadow-md">
                    <Image className="w-4 h-4" />
                    View All Photos
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex-1 bg-slate-200 rounded-lg" />
                <div className="flex-1 bg-slate-200 rounded-lg" />
                <div className="flex-1 bg-slate-900 rounded-lg flex items-center justify-center text-white font-medium cursor-pointer hover:bg-slate-800 transition-colors">
                  +4
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <p className="text-slate-500 text-xs mb-1">Daily Impressions</p>
                <p className="text-lg font-bold text-[#0F172A]">{billboard.viewsPerDay}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <p className="text-slate-500 text-xs mb-1">Rating</p>
                <div className="text-lg font-bold text-[#0F172A] flex items-center gap-1">
                  4.8 <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <p className="text-slate-500 text-xs mb-1">Orders</p>
                <p className="text-lg font-bold text-[#0F172A]">24</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <p className="text-slate-500 text-xs mb-1">Occupancy</p>
                <p className="text-lg font-bold text-[#0F172A]">75%</p>
              </div>
            </div>

            {/* About */}
            <div>
              <h3 className="font-medium text-[#0F172A] mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-slate-400" />
                About this Location
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Premium {billboard.litType.toLowerCase()} located in the heart of {billboard.city}. 
                High visibility area with significant footfall and vehicular traffic. 
                Ideal for brand awareness campaigns and product launches. 
                Surrounded by commercial complexes and retail outlets, ensuring maximum exposure to a diverse audience.
              </p>
            </div>

            {/* Features */}
            <div>
              <h3 className="font-medium text-[#0F172A] mb-3">Features & Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {['24/7 Visibility', 'High Traffic', 'Illuminated', 'Maintenance Included', 'Traffic Signal', 'Commercial Hub'].map((feature) => (
                  <span key={feature} className="bg-white px-3 py-1 border border-slate-200 rounded-full text-sm text-slate-600">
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
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200">
                <h3 className="font-medium text-sm text-[#0F172A]">Technical Specifications</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  { label: 'Media Type', value: billboard.litType },
                  { label: 'Dimensions', value: billboard.size },
                  { label: 'Height from Ground', value: `${billboard.heightFromGround} ft` },
                  { label: 'Orientation', value: 'Landscape' },
                  { label: 'Lighting', value: billboard.litType.includes('LIT') ? 'Yes' : 'No' },
                  { label: 'Material', value: 'Flex / Vinyl' },
                ].map((spec) => (
                  <div key={spec.label} className="grid grid-cols-3 p-4">
                    <span className="text-sm text-slate-500">{spec.label}</span>
                    <span className="col-span-2 text-sm font-medium text-[#0F172A]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Insights */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200">
                <h3 className="font-medium text-sm text-[#0F172A]">Location Insights</h3>
              </div>
              <div className="p-4">
                <div className="aspect-[21/9] bg-slate-100 rounded border border-slate-200 flex items-center justify-center mb-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <MapPin className="w-6 h-6" />
                    Map View Unavailable in Preview
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Latitude</p>
                    <p className="text-sm font-medium font-mono text-[#0F172A]">{billboard.latitude.toFixed(4)}° N</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Longitude</p>
                    <p className="text-sm font-medium font-mono text-[#0F172A]">{billboard.longitude.toFixed(4)}° E</p>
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
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white rounded-lg border border-slate-200 p-6 flex flex-col items-center text-center">
                <p className="text-slate-500 text-sm mb-2">Daily Rate</p>
                <p className="text-3xl font-bold text-[#0F172A] mb-1">₹{billboard.pricePerDay.toLocaleString()}</p>
                <p className="text-xs text-slate-400">Excluding GST</p>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-6 flex flex-col items-center text-center relative overflow-hidden">
                <span className="absolute top-3 right-3 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  SAVE {billboard.discount}%
                </span>
                <p className="text-slate-500 text-sm mb-2">Monthly Rate</p>
                <p className="text-3xl font-bold text-[#4880FF] mb-1">₹{billboard.pricePerMonth.toLocaleString()}</p>
                <p className="text-xs text-slate-400">Billed Monthly</p>
              </div>
            </div>

            {/* Availability Calendar */}
            <div className="bg-white rounded-lg border border-slate-200">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-medium text-sm text-[#0F172A]">Upcoming Availability</h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Available
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Booked
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {Array.from({ length: 14 }, (_, i) => {
                    const day = 7 + i;
                    const isBooked = [10, 11, 12, 13, 14].includes(day);
                    const dayNames = ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue'];
                    return (
                      <div
                        key={i}
                        className={cn(
                          "flex-shrink-0 w-12 h-16 rounded border flex flex-col items-center justify-center text-xs cursor-pointer transition-colors",
                          isBooked 
                            ? "bg-red-50 border-red-100 text-red-700" 
                            : "bg-white border-slate-200 hover:border-green-300 hover:bg-green-50"
                        )}
                      >
                        <span className="opacity-50 text-[10px]">{dayNames[i]}</span>
                        <span className={cn(
                          "font-bold text-sm mt-1",
                          isBooked ? "text-red-700" : "text-[#0F172A]"
                        )}>
                          {day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Booking Info */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3">
              <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-blue-800">Minimum Booking Period</h4>
                <p className="text-sm text-blue-700 mt-1">
                  This inventory requires a minimum booking of 7 days. Discounts apply for bookings longer than 30 days.
                </p>
              </div>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            {/* Performance Summary */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <h3 className="font-medium text-[#0F172A] mb-4">Performance Summary</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">Occupancy Rate (Year to Date)</span>
                    <span className="font-medium text-[#0F172A]">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">Revenue Target</span>
                    <span className="font-medium text-[#0F172A]">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>
            </div>

            {/* Revenue & Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-slate-500 text-xs mb-2">Total Revenue (LTM)</p>
                <p className="text-2xl font-bold text-[#0F172A]">₹18.5L</p>
                <div className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12% vs last year
                </div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-slate-500 text-xs mb-2">Avg. Booking Duration</p>
                <p className="text-2xl font-bold text-[#0F172A]">24 Days</p>
                <p className="text-xs text-slate-400 mt-1">Industry avg: 18 days</p>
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
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 border-b border-slate-200 bg-white flex-shrink-0">
              <div>
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h2 className="text-xl font-bold text-[#0F172A]">{billboard.name}</h2>
                  <span className="bg-slate-100 text-slate-700 font-mono text-xs px-2 py-1 rounded-full">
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
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {billboard.address}, {billboard.city}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 pt-2 border-b border-slate-200 bg-slate-50/50 flex-shrink-0 overflow-x-auto">
              <div className="flex gap-6 min-w-max">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                      activeTab === tab.id
                        ? "border-[#4880FF] text-[#4880FF]"
                        : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto bg-slate-50/30 p-6 pb-24 scrollbar-thin">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="animate-in fade-in-50 duration-300"
                >
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-slate-200 bg-white flex-shrink-0">
              <div className="text-sm">
                <span className="text-slate-500">Status: </span>
                <span className={cn(
                  "font-medium",
                  billboard.status === 'available' ? "text-green-600" : "text-[#0F172A]"
                )}>
                  {billboard.status === 'available' ? 'Ready for Booking' : 'Currently Unavailable'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50 transition-colors flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Edit Details
                </button>
                <button className="px-4 py-2 bg-[#4880FF] hover:bg-[#3D6FE8] text-white rounded-lg text-sm font-medium transition-colors">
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
