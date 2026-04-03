import { useState, useEffect, useCallback } from 'react';
import { hoardingAPI } from '@/lib/api/hoarding';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, MapPin, Star, Info, Clock, TrendingUp, Edit,
  ChevronLeft, ChevronRight, Eye, ZoomIn,
} from 'lucide-react';
import { Billboard, BILLBOARD_STATUS_CONFIG, mapApiBillboard } from '@/types/billboard';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface BillboardDetailsDrawerProps {
  billboard: Billboard | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (billboard: Billboard) => void;
}


type TabType = 'overview' | 'specifications' | 'pricing' | 'analytics';

// ─── Lightbox ────────────────────────────────────────────────────────────────
function Lightbox({ images, startIndex, onClose }: { images: string[]; startIndex: number; onClose: () => void }) {
  const [current, setCurrent] = useState(startIndex);

  const prev = useCallback(() => setCurrent((c) => (c - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [prev, next, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md"
      onClick={onClose}
    >
      <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
        <X className="w-5 h-5" />
      </button>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/70 text-sm font-mono bg-black/40 px-3 py-1 rounded-full">
        {current + 1} / {images.length}
      </div>
      <motion.div
        key={current}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="relative max-w-5xl max-h-[80vh] mx-16"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={images[current]} alt={`Photo ${current + 1}`} className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl" />
      </motion.div>
      {images.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 max-w-[90vw] overflow-x-auto px-4 pb-1">
          {images.map((img, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={cn('flex-shrink-0 w-14 h-10 rounded overflow-hidden border-2 transition-all',
                i === current ? 'border-white scale-110' : 'border-white/30 opacity-60 hover:opacity-90')}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Image Gallery ────────────────────────────────────────────────────────────
function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mainIndex, setMainIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="h-64 bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200">
        <p className="text-slate-400 text-sm">No photos available</p>
      </div>
    );
  }

  const remainingCount = images.length - 4;
  return (
    <>
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox images={images} startIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {/* Main grid */}
    <div className="grid grid-cols-4 gap-4 h-[260px] lg:h-[300px] rounded-xl overflow-hidden">

          {/* Main (large) image */}
          <div className="col-span-3 relative group cursor-zoom-in bg-slate-200" onClick={() => setLightboxIndex(mainIndex)}>
            <img
  src={images[mainIndex]}
  alt={name}
  className="
    w-full h-full
    object-cover
    object-center
    bg-slate-200
    transition-transform duration-500
    group-hover:scale-[1.02]
  "
/>

            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="w-3 h-3" /> View full
            </div>
          </div>

          {/* Right column — 3 thumbnail slots */}
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((slot) => {
              const img = images[slot];
              const isLastSlot = slot === 3;

              if (!img) {
                return (
                  <div key={slot} className="flex-1 bg-slate-100 rounded-sm flex items-center justify-center">
                    <Eye className="w-4 h-4 text-slate-300" />
                  </div>
                );
              }

              return (
                <div key={slot} className="flex-1 relative group cursor-pointer bg-slate-200 overflow-hidden rounded-sm" onClick={() => setLightboxIndex(slot)}>
                  <img src={img} alt={`${name} ${slot + 1}`} className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105" />
                  {isLastSlot && remainingCount > 0 ? (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                      <span className="text-xl font-bold">+{remainingCount}</span>
                      <span className="text-xs opacity-80">more</span>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Thumbnail strip — only when 4+ images */}
        {images.length >= 4 && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {images.map((img, i) => (
              <button key={i} onClick={() => setMainIndex(i)}
                className={cn('flex-shrink-0 w-16 h-11 rounded-lg overflow-hidden border-2 transition-all',
                  mainIndex === i ? 'border-[#4880FF] ring-1 ring-[#4880FF]/30' : 'border-transparent opacity-70 hover:opacity-100 hover:border-slate-300')}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Main Drawer ──────────────────────────────────────────────────────────────
export function BillboardDetailsDrawer({ billboard, isOpen, onClose, onEdit }: BillboardDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [images, setImages] = useState<string[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  useEffect(() => {
    if (!billboard) return;
    console.log('DRAWER BILLBOARD DATA 👉', billboard);
    // Prefer images already on billboard object (mapped from list API)
    if (billboard.images && billboard.images.length > 0) {
      setImages(billboard.images);
      return;
    }

    // Fallback: fetch from media endpoint
    setLoadingMedia(true);
    hoardingAPI.fetchMedia(billboard.id)
      .then((res) => {
        const mediaList: any[] = res?.data?.results ?? [];
        const urls = mediaList.flatMap((m: any) => (m.media_files ?? []).map((f: any) => f.file).filter(Boolean));
        setImages(urls.length ? urls : billboard.imageUrl ? [billboard.imageUrl] : []);
      })
      .catch(() => setImages(billboard.imageUrl ? [billboard.imageUrl] : []))
      .finally(() => setLoadingMedia(false));
  }, [billboard]);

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

      // ── OVERVIEW ────────────────────────────────────────────────────────────
      case 'overview':
        return (
          <div className="space-y-6">
            {loadingMedia ? (
              <div className="h-64 bg-slate-100 rounded-xl animate-pulse flex items-center justify-center">
                <p className="text-slate-400 text-sm">Loading photos…</p>
              </div>
            ) : (
              <ImageGallery images={images} name={billboard.name} />
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Daily Impressions', value: billboard.viewsPerDay ?? '—' },
                { label: 'Rating', value: <span className="flex items-center gap-1">4.8 <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" /></span> },
                { label: 'Orders', value: '24' },
                { label: 'Occupancy', value: '75%' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 text-xs mb-1">{stat.label}</p>
                  <p className="text-lg font-bold text-[#0F172A]">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* About */}
            <div>
              <h3 className="font-semibold text-[#0F172A] mb-2 flex items-center gap-2 text-sm">
                <Info className="w-4 h-4 text-slate-400" />About this Location
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {billboard.description ||
                  `Premium billboard located in the heart of ${billboard.city}. High visibility area with significant footfall and vehicular traffic. Ideal for brand awareness campaigns and product launches.`}
              </p>
            </div>

            {/* Features */}
            <div>
              <h3 className="font-semibold text-[#0F172A] mb-2 text-sm">Features & Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {['24/7 Visibility', 'High Traffic', 'Illuminated', 'Maintenance Included', 'Traffic Signal', 'Commercial Hub'].map((f) => (
                  <span key={f} className="bg-white px-3 py-1 border border-slate-200 rounded-full text-xs text-slate-600">{f}</span>
                ))}
              </div>
            </div>
          </div>
        );

      // ── SPECIFICATIONS ───────────────────────────────────────────────────────
      case 'specifications':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200">
                <h3 className="font-semibold text-sm text-[#0F172A]">Technical Specifications</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                { label: 'Media Type', value: billboard.mediaType || billboard.litType },
                  { label: 'Dimensions', value: billboard.size },
                  { label: 'Total Area', value: `${billboard.totalArea} sq ft` },
                  { label: 'Height from Ground', value: `${billboard.heightFromGround} ft` },
                  { label: 'Orientation', value: 'Landscape' },
                  { label: 'Lighting', value: billboard.litType?.includes('LIT') ? 'Yes' : 'No' },
                  { label: 'Material', value: 'Flex / Vinyl' },
                  { label: 'Area Type', value: billboard.type },
                  { label: 'Traffic Density', value: 'High' },
                ].map((spec) => (
                  <div key={spec.label} className="grid grid-cols-3 p-4">
                    <span className="text-sm text-slate-500">{spec.label}</span>
                    <span className="col-span-2 text-sm font-medium text-[#0F172A]">{spec.value || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200">
                <h3 className="font-semibold text-sm text-[#0F172A]">Location Insights</h3>
              </div>
              <div className="p-4">
                <div className="aspect-[21/9] bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center mb-4">
                  <div className="flex items-center gap-2 text-slate-400 text-sm"><MapPin className="w-5 h-5" />Map View</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Latitude</p>
                    <p className="text-sm font-medium font-mono text-[#0F172A]">{billboard.latitude.toFixed(6)}° N</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Longitude</p>
                    <p className="text-sm font-medium font-mono text-[#0F172A]">{billboard.longitude.toFixed(6)}° E</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      // ── PRICING ──────────────────────────────────────────────────────────────
      case 'pricing':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center text-center">
                <p className="text-slate-500 text-sm mb-2">Daily Rate</p>
                <p className="text-3xl font-bold text-[#0F172A] mb-1">₹{billboard.pricePerDay.toLocaleString()}</p>
                <p className="text-xs text-slate-400">Excluding GST</p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center text-center relative overflow-hidden">
                {billboard.discount > 0 && (
                  <span className="absolute top-3 right-3 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">SAVE {billboard.discount}%</span>
                )}
                <p className="text-slate-500 text-sm mb-2">Monthly Rate</p>
                <p className="text-3xl font-bold text-[#4880FF] mb-1">₹{billboard.pricePerMonth.toLocaleString()}</p>
                <p className="text-xs text-slate-400">Billed Monthly</p>
              </div>
            </div>

            <div className="bg-[#4880FF]/5 border border-[#4880FF]/20 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Grand Total (incl. GST)</p>
                <p className="text-xs text-slate-500 mt-0.5">Including installation, maintenance & {billboard.gstRate}% GST</p>
              </div>
              <p className="text-2xl font-bold text-[#4880FF]">₹{billboard.grandTotal?.toLocaleString() ?? '—'}</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-[#0F172A]">Upcoming Availability</h3>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" />Available</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400" />Booked</span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {Array.from({ length: 14 }, (_, i) => {
                    const day = 7 + i;
                    const isBooked = [10, 11, 12, 13, 14].includes(day);
                    const dn = ['W','T','F','S','S','M','T','W','T','F','S','S','M','T'];
                    return (
                      <div key={i} className={cn('flex-shrink-0 w-11 h-14 rounded-lg border flex flex-col items-center justify-center text-xs cursor-pointer transition-colors',
                        isBooked ? 'bg-red-50 border-red-100 text-red-600' : 'bg-white border-slate-200 hover:border-[#4880FF] hover:bg-blue-50')}>
                        <span className="opacity-50 text-[10px]">{dn[i]}</span>
                        <span className="font-bold text-sm mt-0.5">{day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
              <Clock className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-blue-800">Minimum Booking Period</h4>
                <p className="text-sm text-blue-700 mt-1">This inventory requires a minimum booking of 7 days. Discounts apply for bookings longer than 30 days.</p>
              </div>
            </div>
          </div>
        );

      // ── ANALYTICS ────────────────────────────────────────────────────────────
      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="font-semibold text-[#0F172A] mb-4 text-sm">Performance Summary</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">Occupancy Rate (Year to Date)</span>
                    <span className="font-semibold text-[#0F172A]">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">Revenue Target</span>
                    <span className="font-semibold text-[#0F172A]">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-slate-500 text-xs mb-2">Total Revenue (LTM)</p>
                <p className="text-2xl font-bold text-[#0F172A]">₹18.5L</p>
                <div className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="w-3 h-3 mr-1" />+12% vs last year
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50" />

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
                  <span className="bg-slate-100 text-slate-700 font-mono text-xs px-2 py-1 rounded-full">#{billboard.code}</span>
                  <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', statusConfig.bgClass, statusConfig.textClass)}>
                    {statusConfig.label}
                  </span>
                </div>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />{billboard.address}, {billboard.city}
                </p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 pt-2 border-b border-slate-200 bg-slate-50/50 flex-shrink-0 overflow-x-auto">
              <div className="flex gap-6 min-w-max">
                {tabs.map((tab) => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={cn('py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                      activeTab === tab.id ? 'border-[#4880FF] text-[#4880FF]' : 'border-transparent text-slate-500 hover:text-slate-700')}>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto bg-slate-50/30 p-6 pb-24 scrollbar-thin">
              <AnimatePresence mode="wait">
                <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-slate-200 bg-white flex-shrink-0">
              <div className="text-sm">
                <span className="text-slate-500">Status: </span>
                <span className={cn('font-medium', billboard.status === 'available' ? 'text-green-600' : 'text-[#0F172A]')}>
                  {billboard.status === 'available' ? 'Ready for Booking' : 'Currently Unavailable'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
  onClick={() => {
    if (!billboard || !onEdit) return;
    onClose();          // close details drawer
    onEdit(billboard);  // open edit drawer
  }}
  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50 transition-colors flex items-center gap-2"
>
  <Edit className="w-4 h-4" />Edit Details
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
