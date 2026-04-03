// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/DetailsSidebar.tsx
// ─────────────────────────────────────────────

'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ShoppingCart, Share2, ArrowLeftRight, Heart, Gift,
  Globe, Map, MapPin, Clock, ArrowRight, Zap, Info,
  Star, Building2, MessageSquare, ShieldCheck, Trophy,
  Play, ChevronLeft, ChevronRight, Eye, Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SocialMediaPreview } from '@/components/paid-ads/SocialMediaPreview';
import { AdPackage, CartItem } from '@/types/ads';
import { toast } from 'sonner';
import { format, addDays } from 'date-fns';

interface DetailsSidebarProps {
  package: AdPackage | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
];

const LANGUAGE_SUGGESTIONS = [
  'Hindi','English','Tamil','Telugu','Malayalam','Kannada','Bengali','Marathi',
  'Gujarati','Punjabi','Odia','Urdu','Assamese','Bhojpuri','Konkani','Maithili',
];

// Metric bundling: purchasing a primary metric unlocks free secondary metrics
const METRIC_BUNDLES: Record<string, Array<{ metric: string; ratio: number }>> = {
  Views:       [{ metric: 'Likes', ratio: 0.01 }, { metric: 'Comments', ratio: 0.001 }],
  Likes:       [{ metric: 'Comments', ratio: 0.05 }],
  Subscribers: [{ metric: 'Views', ratio: 10 }, { metric: 'Likes', ratio: 5 }],
  Shares:      [{ metric: 'Likes', ratio: 2 }, { metric: 'Comments', ratio: 0.5 }],
};

const METRIC_RATES: Record<string, number> = {
  Likes: 1, Comments: 3, Shares: 2.5, Saves: 2, Views: 0.05, Subscribers: 15,
  'Profile Visits': 4, Reposts: 20,
  'Email Sends': 0.15, 'Template Design': 500, 'List Segmentation': 300,
  'A/B Testing': 200, 'Analytics Dashboard': 150, 'Deliverability Optimization': 400,
  'Marketing Conversations': 0.35, 'Utility Messages': 0.20, 'Media Messages': 0.45,
  'Template Messages': 0.25, 'Interactive Buttons': 0.30, 'Quick Replies': 0.28,
  Opens: 0.10, Clicks: 0.5, Impressions: 0.08, Installs: 45, Conversions: 200,
};

type RegionType = 'International' | 'National' | 'Regional' | 'Local';

const SCOPE_OPTIONS: Array<{ id: RegionType; label: string; sub: string; price: string }> = [
  { id: 'National',      label: 'National',  sub: 'All India',       price: 'Base Price' },
  { id: 'Regional',      label: 'Regional',  sub: 'Specific State',  price: '+10%' },
  { id: 'Local',         label: 'Local',     sub: 'City/District',   price: '+20%' },
  { id: 'International', label: 'Global',    sub: 'Worldwide',       price: '+30%' },
];

export function DetailsSidebar({ package: pkg, onClose, onAddToCart }: DetailsSidebarProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionType>('National');
  const [selectedState, setSelectedState] = useState('');
  const [languages, setLanguages] = useState<string[]>([]);
  const [languageInput, setLanguageInput] = useState('');
  const [showLangSuggestions, setShowLangSuggestions] = useState(false);
  const [metricQuantities, setMetricQuantities] = useState<Record<string, number>>({});
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  useState(() => {
    if (typeof window !== 'undefined') {
      const now = new Date();
      setStartDate(now);
      setEndDate(addDays(now, (pkg?.durationOptions[0] || 7) - 1));
    }
  });
  const languageInputRef = useRef<HTMLInputElement>(null);

  if (!pkg) return null;

  // Duration
  const duration = startDate && endDate
    ? Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
    : (pkg.durationOptions[0] || 7);

  // Price calculation
  const calculatePrice = () => {
    let basePrice = pkg.baseRate;

    if (pkg.pricingModel === 'CPE') {
      let total = 0;
      Object.entries(metricQuantities).forEach(([name, qty]) => {
        total += (METRIC_RATES[name] || 0) * qty;
      });
      basePrice = total || basePrice;
    } else if (pkg.pricingModel === 'CPC') {
      basePrice = basePrice * 100;
    } else if (pkg.pricingModel === 'CPM') {
      basePrice = basePrice * 10;
    } else if (pkg.pricingModel === 'CPI') {
      basePrice = basePrice * 50;
    }

    const durationMultiplier = duration / 7;
    const regionalMultiplier = selectedRegion === 'International' ? 1.30 : selectedRegion === 'Regional' ? 1.10 : selectedRegion === 'Local' ? 1.20 : 1.0;
    const baseSubtotal = basePrice * durationMultiplier;
    const regionalCharge = baseSubtotal * (regionalMultiplier - 1);
    const subtotal = baseSubtotal + regionalCharge;
    const gst = subtotal * 0.18;
    const total = subtotal + gst;
    return { subtotal, gst, total, baseSubtotal, regionalCharge };
  };

  const { gst, total, baseSubtotal, regionalCharge } = calculatePrice();

  // Bundled/free metrics
  const includedMetrics: Record<string, number> = {};
  Object.entries(metricQuantities).forEach(([primary, qty]) => {
    const bundles = METRIC_BUNDLES[primary];
    if (bundles && qty > 0) {
      bundles.forEach(b => {
        const inc = Math.floor(qty * b.ratio);
        if (inc > 0) includedMetrics[b.metric] = (includedMetrics[b.metric] || 0) + inc;
      });
    }
  });

  const updateMetricQty = (name: string, value: number) => {
    setMetricQuantities(prev => ({ ...prev, [name]: value }));
  };

  const handleStartDateChange = (date: Date | undefined) => {
    if (date) {
      setStartDate(date);
      if (endDate && date > endDate) setEndDate(addDays(date, 6));
    }
  };

  const handleEndDateChange = (date: Date | undefined) => {
    if (date && startDate && date >= startDate) setEndDate(date);
  };

  const handleLanguageKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && languageInput.trim()) {
      e.preventDefault();
      if (!languages.includes(languageInput.trim())) setLanguages([...languages, languageInput.trim()]);
      setLanguageInput('');
      setShowLangSuggestions(false);
    }
  };

  const handleAddToCart = () => {
    const cartItem: CartItem = {
      package: pkg, duration, quantity: 1,
      selectedMetrics: metricQuantities, totalPrice: total,
      startDate, endDate, targetRegion: selectedRegion,
      targetState: (selectedRegion === 'Regional' || selectedRegion === 'Local') ? selectedState : undefined,
      languages: languages.length > 0 ? languages : undefined,
    };
    onAddToCart(cartItem);
    toast.success(`Added to Cart ✓ — ₹${total.toLocaleString("en-IN", { maximumFractionDigits: 0 })} total`, {
      description: `${pkg.title} for ${duration} day${duration !== 1 ? 's' : ''}`,
    });
  };

  const filteredLangSuggestions = LANGUAGE_SUGGESTIONS.filter(l =>
    l.toLowerCase().includes(languageInput.toLowerCase()) && !languages.includes(l)
  );

  const isSocial = pkg.category === 'Social';
  const socialPlatform = pkg.platform as 'Meta' | 'YouTube';
  const socialFormat = pkg.platform === 'YouTube' ? 'instream' : 'feed';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed inset-y-0 right-0 w-[900px] bg-white shadow-2xl z-50 overflow-hidden flex flex-col"
        style={{ fontFamily: '"Poppins", sans-serif' }}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between p-4 border-b bg-white flex-shrink-0">
          <div>
            <h2 className="text-xl font-semibold text-[#0E1116]">{pkg.title}</h2>
            <p className="text-xs text-gray-600 mt-0.5">{pkg.platform} • {pkg.agency}</p>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="text-gray-500 hover:text-[#6B2FE0] hover:bg-[#6B2FE0]/5"
              onClick={() => toast.success('Link copied to clipboard')}>
              <Share2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-gray-500 hover:text-[#6B2FE0] hover:bg-[#6B2FE0]/5"
              onClick={() => toast.info('Added to compare list')}>
              <ArrowLeftRight className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-gray-500 hover:text-[#E63946] hover:bg-[#E63946]/5"
              onClick={() => toast.success('Package saved to favourites')}>
              <Heart className="w-4 h-4" />
            </Button>
            <div className="w-px h-5 bg-gray-200 mx-1" />
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-900 hover:bg-gray-100" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* ── Split body ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 divide-x h-full">

            {/* ── Left Column ── */}
            <div className="p-4 h-full flex flex-col">
              {/* Preview */}
              <div className="relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200 mb-4 group aspect-video shadow-sm">
                <div className="absolute top-3 right-3 z-20">
                  <Button size="sm" className="bg-black/70 hover:bg-black/90 text-white rounded-lg h-7 text-xs backdrop-blur-md gap-2">
                    <Play className="w-3 h-3 fill-current" /> Preview
                  </Button>
                </div>
                <div className="w-full h-full">
                  {isSocial ? (
                    <div className="transform scale-[0.85] origin-center h-full overflow-hidden flex justify-center items-center">
                      <SocialMediaPreview platform={socialPlatform} format={socialFormat} movieTitle="Cinema Experience" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                      <div className="w-16 h-16 rounded-full bg-gray-200 mb-3 animate-pulse" />
                      <p className="text-xs">No preview available</p>
                    </div>
                  )}
                </div>
                <button className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:scale-105 transition-transform opacity-0 group-hover:opacity-100 z-10">
                  <ChevronLeft className="w-4 h-4 text-gray-700" />
                </button>
                <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:scale-105 transition-transform opacity-0 group-hover:opacity-100 z-10">
                  <ChevronRight className="w-4 h-4 text-gray-700" />
                </button>
              </div>

              <Tabs defaultValue="details" className="w-full flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="details">Ad Details</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                  <TabsTrigger value="vendor">Vendor</TabsTrigger>
                </TabsList>

                <div className="flex-1 overflow-y-auto -mr-2 pr-2">
                  {/* ── Details Tab ── */}
                  <TabsContent value="details" className="space-y-4 mt-0">
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                      <div className="p-3 bg-gray-50/80 border-b border-gray-100 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-sm
                          ${pkg.platform === 'Google' ? 'bg-blue-500' : pkg.platform === 'Apple' ? 'bg-gray-800' :
                            pkg.platform === 'Meta' ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                            pkg.platform === 'YouTube' ? 'bg-red-600' : pkg.platform === 'Email' ? 'bg-blue-600' :
                            pkg.platform === 'WhatsApp' ? 'bg-[#25D366]' : 'bg-gray-500'}`}>
                          {pkg.platform.substring(0, 1)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{pkg.platform} {pkg.adType}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{pkg.pricingModel}</Badge>
                            <span className="text-[10px] text-gray-400">•</span>
                            <span className="text-[10px] text-gray-500">{pkg.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="space-y-1.5">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Info className="w-3 h-3" /> About this ad
                          </h4>
                          <p className="text-xs text-gray-600 leading-relaxed">{pkg.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="bg-green-50/50 p-2 rounded border border-green-100 text-[10px] text-green-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            Instant Activation
                          </div>
                          <div className="bg-blue-50/50 p-2 rounded border border-blue-100 text-[10px] text-blue-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            Real-time Analytics
                          </div>
                        </div>
                      </div>
                    </div>

                    {isSocial && (
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-500">Available Formats</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Feed', 'Story', 'Reel'].map(f => (
                            <div key={f} className="text-center p-2 rounded border border-gray-100 bg-gray-50 text-xs text-gray-600">{f}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* ── Reviews Tab ── */}
                  <TabsContent value="reviews" className="space-y-4 mt-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Client Reviews
                      </h3>
                      <Badge variant="secondary" className="bg-green-100 text-green-700">4.8 ★</Badge>
                    </div>
                    {[1, 2, 3].map(i => (
                      <div key={i} className="bg-gray-50 p-3 rounded-lg border border-gray-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-[10px] font-bold text-gray-600">
                              {String.fromCharCode(65 + i)}
                            </div>
                            <span className="text-xs font-medium">Verified Client</span>
                          </div>
                          <span className="text-[10px] text-gray-400">{i * 2} days ago</span>
                        </div>
                        <div className="flex text-yellow-400 text-[10px] gap-0.5">
                          {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 fill-current" />)}
                        </div>
                        <p className="text-xs text-gray-600">Excellent results! Saw a 30% increase in engagement within the first week. Highly recommended for cinema campaigns.</p>
                      </div>
                    ))}
                  </TabsContent>

                  {/* ── Vendor Tab ── */}
                  <TabsContent value="vendor" className="space-y-4 mt-0">
                    <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-200 mb-4 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-b from-[#6B2FE0]/10 to-transparent" />
                      <div className="w-16 h-16 bg-[#6B2FE0] rounded-full mx-auto mb-3 flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-md relative z-10">
                        {pkg.agency.substring(0, 1)}
                      </div>
                      <h3 className="font-bold text-lg text-[#0E1116]">{pkg.agency}</h3>
                      <p className="text-xs text-gray-500">Premium Ad Partner</p>
                      <div className="flex items-center justify-center gap-2 mt-2">
                        <Badge className="bg-blue-100 text-blue-700 border-0 flex items-center gap-1 hover:bg-blue-100">
                          <ShieldCheck className="w-3 h-3" /> Verified
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-yellow-500" /> Top Rated
                        </Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-white border border-gray-200 rounded-lg text-center shadow-sm">
                        <div className="text-lg font-bold text-[#6B2FE0]">500+</div>
                        <div className="text-[10px] text-gray-500 uppercase tracking-wide">Campaigns</div>
                      </div>
                      <div className="p-3 bg-white border border-gray-200 rounded-lg text-center shadow-sm">
                        <div className="text-lg font-bold text-[#6B2FE0]">98%</div>
                        <div className="text-[10px] text-gray-500 uppercase tracking-wide">Success Rate</div>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full h-8 text-xs gap-2">
                      <MessageSquare className="w-3 h-3" /> Contact Vendor
                    </Button>
                  </TabsContent>
                </div>
              </Tabs>
            </div>

            {/* ── Right Column — Configuration ── */}
            <div className="p-4 space-y-8 bg-gray-50/50 overflow-y-auto">

              {/* Step 1: Define Goals */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2 text-gray-900">
                    <Zap className="w-4 h-4 text-[#6B2FE0]" /> Define Goals
                  </h3>
                  <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Step 1</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {pkg.metrics.map(metric => {
                    const isHighVolume = ['Views', 'Impressions', 'Reach'].includes(metric.name);
                    const maxLimit = isHighVolume ? 10000000 : Math.max(metric.value * 50, 100000);
                    const minLimit = metric.value;
                    const rate = METRIC_RATES[metric.name] || 0;
                    const currentQty = metricQuantities[metric.name] !== undefined ? metricQuantities[metric.name] : minLimit;
                    const itemCost = currentQty * rate;

                    const MetricIcon = metric.name.includes('Like') ? Heart :
                      metric.name.includes('Comment') ? MessageSquare :
                      metric.name.includes('Share') ? Share2 :
                      metric.name.includes('Save') ? Save :
                      metric.name.includes('View') ? Eye :
                      Zap;

                    return (
                      <div key={metric.name} className="group relative rounded-lg border border-zinc-200 bg-white p-2.5 transition-all duration-200 hover:border-[#6B2FE0]/50 hover:shadow-sm">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <MetricIcon className="w-3 h-3 text-zinc-400" />
                              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 truncate max-w-[110px]">
                                {metric.name}
                              </span>
                              {isHighVolume && (
                                <span className="inline-flex items-center rounded bg-zinc-50 px-1 py-px text-[7px] font-medium text-zinc-500 border border-zinc-100">High Vol</span>
                              )}
                            </div>
                            <span className="text-[12px] font-medium text-zinc-400">
                              {rate > 0 ? `₹${rate} / ${metric.unit.replace(/s$/, '')}` : 'Free'}
                            </span>
                          </div>

                          <div className="flex items-end justify-between gap-2">
                            <div className="flex flex-col -space-y-0.5">
                              <span className="text-base font-bold tracking-tight text-zinc-900" suppressHydrationWarning>₹{itemCost.toLocaleString("en-IN")}</span>
                              <span className="text-[9px] font-medium text-zinc-400">Min: {minLimit.toLocaleString()}</span>
                            </div>

                            <div className="relative flex w-32 items-center rounded-md bg-zinc-50 border border-zinc-200 py-0.5 pl-2 transition-all focus-within:bg-white focus-within:border-[#6B2FE0] focus-within:ring-1 focus-within:ring-[#6B2FE0] hover:border-zinc-300">
                              <Input
                                type="number"
                                min={minLimit}
                                max={maxLimit}
                                value={currentQty}
                                onChange={e => {
                                  const val = parseInt(e.target.value);
                                  updateMetricQty(metric.name, isNaN(val) ? 0 : val);
                                }}
                                className="h-6 w-full border-0 bg-transparent py-0 pl-0 pr-14 text-xs font-bold text-zinc-900 focus-visible:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                              />
                              <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
                                <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">
                                  {metric.unit === 'Subscribers' ? 'Subs' : metric.unit}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        {/* Accent bar on hover */}
                        <div className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-[#6B2FE0] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Unlocked Bonuses */}
              <AnimatePresence>
                {Object.keys(includedMetrics).length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-gradient-to-br from-[#6B2FE0]/5 to-purple-50 p-4 rounded-xl border border-[#6B2FE0]/20 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                      <Gift className="w-24 h-24 text-[#6B2FE0]" />
                    </div>
                    <h3 className="text-sm font-bold text-[#6B2FE0] mb-3 flex items-center gap-2">
                      <Gift className="w-4 h-4" /> Unlocked Bonuses
                    </h3>
                    <div className="grid grid-cols-2 gap-2 relative z-10">
                      {Object.entries(includedMetrics).map(([name, qty]) => (
                        <div key={name} className="bg-white/80 backdrop-blur-sm p-2 rounded-lg border border-[#6B2FE0]/10 flex items-center justify-between">
                          <span className="text-xs text-gray-700">{name}</span>
                          <Badge className="bg-[#6B2FE0] hover:bg-[#6B2FE0] text-white text-[10px] h-5">+{qty.toLocaleString()}</Badge>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step 2: Campaign Schedule */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2 text-gray-900">
                    <Clock className="w-4 h-4 text-[#6B2FE0]" /> Campaign Schedule
                  </h3>
                  <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Step 2</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
                  <div className="flex gap-2">
                    {[7, 14, 30].map(d => (
                      <button
                        key={d}
                        onClick={() => { if (startDate) setEndDate(addDays(startDate, d - 1)); }}
                        className={`flex-1 py-1.5 text-xs rounded-md border transition-colors ${duration === d ? 'bg-[#6B2FE0] text-white border-[#6B2FE0]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'}`}
                      >
                        {d} Days
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 space-y-1.5">
                      <label className="text-[10px] font-medium text-gray-500 uppercase">Start Date</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal h-8 text-xs" suppressHydrationWarning>
                            {startDate ? format(startDate, 'dd MMM, yyyy') : 'Pick date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={startDate} onSelect={handleStartDateChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="pt-5 text-gray-300"><ArrowRight className="w-4 h-4" /></div>
                    <div className="flex-1 space-y-1.5">
                      <label className="text-[10px] font-medium text-gray-500 uppercase">End Date</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal h-8 text-xs" suppressHydrationWarning>
                            {endDate ? format(endDate, 'dd MMM, yyyy') : 'Pick date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={endDate} onSelect={handleEndDateChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              </section>

              {/* Step 3: Audience Location */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2 text-gray-900">
                    <Globe className="w-4 h-4 text-[#6B2FE0]" /> Audience Location
                  </h3>
                  <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Step 3</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
                  <label className="text-xs font-medium text-gray-700">Where do you want to show your ad?</label>
                  <div className="grid grid-cols-2 gap-3">
                    {SCOPE_OPTIONS.map(scope => {
                      const isSelected = selectedRegion === scope.id;
                      return (
                        <button
                          key={scope.id}
                          onClick={() => {
                            setSelectedRegion(scope.id);
                            if (scope.id === 'National' || scope.id === 'International') setSelectedState('');
                          }}
                          className={`flex flex-col justify-between p-3 rounded-xl border-2 transition-all duration-200 text-left h-24 ${
                            isSelected
                              ? 'bg-purple-50 border-[#6B2FE0] shadow-sm'
                              : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-200 shadow-sm ring-1 ring-gray-200'
                          }`}
                        >
                          <div className="w-full flex justify-end">
                            <Badge variant="secondary" className={`text-[10px] font-medium border-0 px-2 h-5 ${isSelected ? 'bg-[#6B2FE0]/10 text-[#6B2FE0]' : 'bg-gray-100 text-gray-600'}`}>
                              {scope.price}
                            </Badge>
                          </div>
                          <div className="space-y-0.5">
                            <div className={`text-sm font-bold ${isSelected ? 'text-[#6B2FE0]' : 'text-gray-900'}`}>{scope.label}</div>
                            <div className="text-xs text-gray-500 font-medium">{scope.sub}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {(selectedRegion === 'Regional' || selectedRegion === 'Local') && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2"
                      >
                        <label className="text-xs font-medium text-gray-700">Select State</label>
                        <Select value={selectedState} onValueChange={setSelectedState}>
                          <SelectTrigger className="w-full h-9 text-xs">
                            <SelectValue placeholder="Choose a State..." />
                          </SelectTrigger>
                          <SelectContent>
                            {INDIAN_STATES.map(state => (
                              <SelectItem key={state} value={state} className="text-xs">{state}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>

              {/* Step 4: Languages */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2 text-gray-900">
                    <MessageSquare className="w-4 h-4 text-[#6B2FE0]" /> Target Languages
                  </h3>
                  <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Step 4</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
                  <div className="relative">
                    <Input
                      ref={languageInputRef}
                      placeholder="Type a language and press Enter..."
                      value={languageInput}
                      onChange={e => { setLanguageInput(e.target.value); setShowLangSuggestions(true); }}
                      onKeyDown={handleLanguageKeyDown}
                      onFocus={() => setShowLangSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowLangSuggestions(false), 150)}
                      className="h-9 text-xs"
                    />
                    <AnimatePresence>
                      {showLangSuggestions && filteredLangSuggestions.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto"
                        >
                          {filteredLangSuggestions.slice(0, 8).map(lang => (
                            <button
                              key={lang}
                              onMouseDown={() => {
                                if (!languages.includes(lang)) setLanguages([...languages, lang]);
                                setLanguageInput('');
                                setShowLangSuggestions(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-[#6B2FE0]/5 hover:text-[#6B2FE0] transition-colors"
                            >
                              {lang}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Selected languages */}
                  {languages.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {languages.map(lang => (
                        <Badge key={lang} variant="secondary" className="gap-1 text-xs bg-[#6B2FE0]/10 text-[#6B2FE0] hover:bg-[#6B2FE0]/20">
                          {lang}
                          <button onClick={() => setLanguages(languages.filter(l => l !== lang))} className="hover:opacity-70">
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Pre-suggested from package */}
                  {languages.length === 0 && pkg.languages && pkg.languages.length > 0 && (
                    <div>
                      <p className="text-[10px] text-gray-400 mb-1.5">Suggested for this package:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {pkg.languages.map(lang => (
                          <button
                            key={lang}
                            onClick={() => !languages.includes(lang) && setLanguages([...languages, lang])}
                            className="px-2 py-0.5 text-[10px] border border-gray-200 rounded-full text-gray-600 hover:border-[#6B2FE0] hover:text-[#6B2FE0] transition-colors"
                          >
                            + {lang}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="border-t bg-white p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20 flex-shrink-0">
          <div className="flex items-end justify-between mb-4">
            <div className="space-y-1">
              <p className="text-xs text-gray-500">Total Estimation</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-[#0E1116]" suppressHydrationWarning>₹{total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                <span className="text-xs text-gray-400">incl. GST</span>
              </div>
            </div>
            <div className="text-right space-y-1">
              <div className="text-xs text-gray-500 flex justify-end gap-2">
                <span>Base: ₹{baseSubtotal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                {regionalCharge > 0 && <span className="text-[#E63946]">+ Region: ₹{regionalCharge.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>}
              </div>
              <div className="text-[10px] text-gray-400" suppressHydrationWarning>GST (18%): ₹{gst.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</div>
            </div>
          </div>
          <Button
            className="w-full bg-[#0E1116] hover:bg-[#0E1116]/90 text-white h-12 text-base shadow-lg hover:shadow-xl transition-all gap-2"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="w-5 h-5" />
            Add Package to Cart
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
