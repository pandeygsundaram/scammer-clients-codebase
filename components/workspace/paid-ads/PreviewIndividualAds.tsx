"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Eye, ThumbsUp, MessageCircle, Share2, MousePointer, Download,
  UserPlus, AlertCircle, Calculator, TrendingDown, Heart, Bookmark,
  User, Flame, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// ─── Data ──────────────────────────────────────────────────────────────────────

const sampleAds = [
  {
    id: 'IAD-001',
    name: 'Instagram Reel Campaign',
    platform: 'Meta',
    platformSubtitle: 'SocialBoost Media',
    adCategory: 'Social Media Ads',
    format: 'Reel',
    baseRate: 100,
    gstEnabled: true,
    region: 'India',
    description:
      'High-engagement Reels campaign targeting movie enthusiasts with vertical video content',
    campaignType: 'CPE Model',
    previewType: 'Movie Trailer / Poster',
    metrics: [
      { id: 'likes',          icon: Heart,      label: 'Likes',          price: 1.00,  isFree: true,  color: '#E91E63' },
      { id: 'comments',       icon: MessageCircle, label: 'Comments',    price: 3.00,  isFree: false, color: '#9C27B0' },
      { id: 'shares',         icon: Share2,     label: 'Shares',         price: 2.50,  isFree: true,  color: '#2196F3' },
      { id: 'saves',          icon: Bookmark,   label: 'Saves',          price: 2.00,  isFree: false, color: '#FF9800' },
      { id: 'profile_visits', icon: User,       label: 'Profile Visits', price: 4.00,  isFree: false, color: '#4CAF50' },
    ],
    volumePricing: {
      enabled: true,
      message:
        'Order more, pay less! Prices automatically decrease as volume increases. PLUS: Get FREE complementary metrics (100K Views = 1K Likes + 100 Comments FREE!)',
    },
    discountInfo: '20% off on 30-day campaigns',
    relatedFormats: ['Feed Post', 'Story', 'Reel'],
  },
  {
    id: 'IAD-002',
    name: 'YouTube In-Stream Skippable Ad',
    platform: 'YouTube',
    platformSubtitle: 'VideoReach Agency',
    adCategory: 'Video Ads',
    format: 'In-Stream Skippable',
    baseRate: 500,
    gstEnabled: true,
    region: 'India',
    description:
      'High-impact pre-roll video ad with guaranteed viewability and engagement tracking',
    campaignType: 'CPV Model',
    previewType: 'Video Preview',
    metrics: [
      { id: 'views',       icon: Eye,          label: 'Views',       price: 0.05, isFree: false, color: '#F44336' },
      { id: 'likes',       icon: ThumbsUp,     label: 'Likes',       price: 1.00, isFree: true,  color: '#2196F3' },
      { id: 'comments',    icon: MessageCircle,label: 'Comments',    price: 3.00, isFree: false, color: '#4CAF50' },
      { id: 'subscribers', icon: UserPlus,     label: 'Subscribers', price: 15.00,isFree: false, color: '#9C27B0' },
    ],
    volumePricing: {
      enabled: true,
      message: 'Volume-based pricing with tiered discounts. Better rates as your campaign scales!',
    },
    discountInfo: '15% off on campaigns over ₹10,000',
    relatedFormats: ['In-Stream Skippable', 'Non-Skippable', 'Shorts'],
  },
  {
    id: 'IAD-003',
    name: 'Google Responsive Search Ad',
    platform: 'Google Ads',
    platformSubtitle: 'SearchPro Agency',
    adCategory: 'Search Ads',
    format: 'Responsive Search Ad',
    baseRate: 800,
    gstEnabled: true,
    region: 'Global',
    description:
      'Premium search placement with high-intent keyword targeting and conversion tracking',
    campaignType: 'CPC Model',
    previewType: 'Ad Copy Preview',
    metrics: [
      { id: 'impressions', icon: Eye,          label: 'Impressions', price: 0.03, isFree: false, color: '#FF5722' },
      { id: 'clicks',      icon: MousePointer, label: 'Clicks',      price: 5.00, isFree: false, color: '#3F51B5' },
      { id: 'conversions', icon: Download,     label: 'Conversions', price: 25.00,isFree: false, color: '#4CAF50' },
    ],
    volumePricing: {
      enabled: true,
      message: 'Smart CPC pricing with volume discounts on click packages.',
    },
    discountInfo: null,
    relatedFormats: ['Text Ad', 'Responsive Search Ad', 'Dynamic Search Ad'],
  },
];

// ─── Date picker sub-component (no external deps) ──────────────────────────────

function MiniDatePicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);

  // Parse current value (YYYY-MM-DD)
  const parsed = value ? new Date(value + 'T00:00:00') : new Date();
  const [viewYear,  setViewYear]  = useState(parsed.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed.getMonth());

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  const daysInMonth  = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekDay = new Date(viewYear, viewMonth, 1).getDay();

  const cells: (number | null)[] = [
    ...Array(firstWeekDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const select = (day: number) => {
    const mm = String(viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    onChange(`${viewYear}-${mm}-${dd}`);
    setOpen(false);
  };

  const selectedDay = value
    ? (() => {
        const d = new Date(value + 'T00:00:00');
        return d.getFullYear() === viewYear && d.getMonth() === viewMonth
          ? d.getDate()
          : null;
      })()
    : null;

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  // Friendly display
  const display = value
    ? (() => {
        const d = new Date(value + 'T00:00:00');
        return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      })()
    : 'Pick date';

  return (
    <div className="relative">
      <Label className="text-xs text-gray-500 font-medium block mb-1">{label}</Label>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-left text-gray-700 dark:text-gray-300 flex items-center gap-2 hover:border-[#4880FF] transition-colors focus:outline-none focus:ring-2 focus:ring-[#4880FF]/30"
      >
        {/* calendar icon SVG */}
        <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8"  y1="2" x2="8"  y2="6"/>
          <line x1="3"  y1="10" x2="21" y2="10"/>
        </svg>
        <span className={value ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>{display}</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl p-3 w-64">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-3">
            <button type="button" onClick={prevMonth} className="w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button type="button" onClick={nextMonth} className="w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-[10px] font-semibold text-gray-400 py-1">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, i) =>
              day === null ? (
                <div key={i} />
              ) : (
                <button
                  key={i}
                  type="button"
                  onClick={() => select(day)}
                  className={`h-8 w-full rounded-lg text-xs font-medium transition-all ${
                    selectedDay === day
                      ? 'bg-[#4880FF] text-white'
                      : 'hover:bg-[#4880FF]/10 text-gray-700 dark:text-gray-300 hover:text-[#4880FF]'
                  }`}
                >
                  {day}
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function PreviewIndividualAds() {
  const [selectedAd,       setSelectedAd]       = useState(sampleAds[0]);
  const [selectedFormat,   setSelectedFormat]   = useState(sampleAds[0].format);
  const [metricQuantities, setMetricQuantities] = useState<Record<string, number>>({});
  const [duration,         setDuration]         = useState(7);
  const [startDate,        setStartDate]        = useState('2026-01-21');
  const [endDate,          setEndDate]          = useState('2026-01-27');

  // ── Cost calc ─────────────────────────────────────────────
  const calculateTotal = () => {
    let subtotal = selectedAd.baseRate * duration;
    selectedAd.metrics.forEach(m => {
      if (!m.isFree) subtotal += (metricQuantities[m.id] || 0) * m.price;
    });
    const gst   = selectedAd.gstEnabled ? subtotal * 0.18 : 0;
    return { subtotal, gst, total: subtotal + gst, baseTotal: selectedAd.baseRate * duration };
  };

  const handleQty = (id: string, val: string) =>
    setMetricQuantities(p => ({ ...p, [id]: parseInt(val) || 0 }));

  const handleAdChange = (ad: typeof sampleAds[0]) => {
    setSelectedAd(ad);
    setSelectedFormat(ad.format);
    setMetricQuantities({});
  };

  const { subtotal, gst, total, baseTotal } = calculateTotal();

  return (
    <div className="space-y-4 lg:space-y-6 font-[Poppins,sans-serif]">

      {/* Info Note */}
      <Alert className="border-l-4 border-[#4880FF] bg-[#4880FF]/5 dark:bg-[#4880FF]/10">
        <AlertCircle className="h-4 w-4 text-[#4880FF]" />
        <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">Marketplace Preview:</strong>{' '}
          This is exactly how producers will see and interact with your ad placements in the CineArtery marketplace.
        </AlertDescription>
      </Alert>

      {/* Header */}
      <div>
        <h2 className="text-xl lg:text-2xl font-bold text-[#0a1128] dark:text-white">
          Ad Marketplace Preview
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Producer&apo;s interactive view of your ad placements
        </p>
      </div>

      {/* Ad Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {sampleAds.map(ad => (
          <button
            key={ad.id}
            onClick={() => handleAdChange(ad)}
            className={`text-left p-3 rounded-xl border-2 transition-all ${
              selectedAd.id === ad.id
                ? 'border-[#4880FF] bg-[#4880FF]/5 dark:bg-[#4880FF]/10 shadow-sm'
                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-[#4880FF]/40 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h4 className="font-semibold text-sm text-[#0a1128] dark:text-white line-clamp-1">
                  {ad.name}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {ad.platform} • {ad.platformSubtitle}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <Badge variant="outline" className="text-[10px] py-0">{ad.adCategory}</Badge>
              <span className="font-bold text-[#4880FF]">₹{ad.baseRate}/day</span>
            </div>
          </button>
        ))}
      </div>

      {/* Main Preview Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#0a1128] dark:text-white">{selectedAd.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {selectedAd.platform} • {selectedAd.platformSubtitle}
            </p>
          </div>
          <Badge className="bg-[#4880FF]/10 text-[#4880FF] border-0 font-semibold">
            {selectedAd.campaignType}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2">

          {/* ── Left: Campaign Overview ── */}
          <div className="p-6 border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-gray-800 space-y-5">

            {/* Campaign overview card */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-4 rounded-full bg-[#4880FF]" />
                <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                  Campaign Overview
                </Label>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 bg-[#4880FF]">
                    {selectedAd.platform.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#0a1128] dark:text-white">
                      {selectedAd.platform} {selectedAd.format} Campaign
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{selectedAd.campaignType}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {selectedAd.description}
                </p>
              </div>
            </div>

            {/* Format Tabs */}
            <div>
              <Label className="text-sm font-semibold text-gray-900 dark:text-white mb-3 block">
                Ad Format Preview
              </Label>
              <Tabs value={selectedFormat} onValueChange={setSelectedFormat}>
                <TabsList
                  className="w-full bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-4"
                  style={{ display: 'grid', gridTemplateColumns: `repeat(${selectedAd.relatedFormats.length}, 1fr)` }}
                >
                  {selectedAd.relatedFormats.map(fmt => (
                    <TabsTrigger
                      key={fmt}
                      value={fmt}
                      className="text-xs rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm data-[state=active]:text-[#4880FF] data-[state=active]:font-semibold"
                    >
                      {fmt}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {/* Preview box */}
                {selectedAd.relatedFormats.map(fmt => (
                  <TabsContent key={fmt} value={fmt}>
                    <div className="rounded-xl border-2 border-dashed border-[#4880FF]/30 bg-[#4880FF]/5 dark:bg-[#4880FF]/10 p-8 text-center">
                      <div className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center bg-[#4880FF]/20">
                        <Eye className="w-8 h-8 text-[#4880FF]" />
                      </div>
                      <p className="font-semibold text-sm mb-1 text-[#0a1128] dark:text-white">
                        {selectedAd.previewType}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{fmt} format preview</p>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>

              {/* Engagement row */}
              <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                {[Heart, MessageCircle, Share2].map((Icon, i) => (
                  <button key={i} className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-[#4880FF] hover:bg-[#4880FF]/10 transition-all">
                    <Icon className="w-5 h-5" />
                  </button>
                ))}
                <button className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all ml-auto">
                  <Bookmark className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* ── Right: Pricing Calculator ── */}
          <div className="p-6 space-y-5">

            {/* Section title */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#4880FF]" />
                <h4 className="font-semibold text-[#0a1128] dark:text-white">Pricing Calculator</h4>
              </div>
              <span className="text-xs font-medium text-[#4880FF] bg-[#4880FF]/10 px-2.5 py-1 rounded-full">
                Volume discounts + FREE bundles
              </span>
            </div>

            {/* Volume pricing alert */}
            {selectedAd.volumePricing.enabled && (
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-3">
                <Flame className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">
                    Volume-Based Pricing + Smart Bundling
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-500 leading-relaxed">
                    {selectedAd.volumePricing.message}
                  </p>
                </div>
              </div>
            )}

            {/* Metrics header */}
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                Target Engagement Metrics
              </Label>
            </div>

            {/* Metrics grid */}
            <div className="grid grid-cols-2 gap-3">
              {selectedAd.metrics.map(metric => {
                const Icon = metric.icon;
                const qty  = metricQuantities[metric.id] || 0;
                const cost = metric.isFree ? 0 : qty * metric.price;
                return (
                  <div
                    key={metric.id}
                    className={`rounded-xl border p-3 space-y-2 transition-colors ${
                      metric.isFree
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" style={{ color: metric.color }} />
                        <Label className="text-xs font-semibold text-gray-900 dark:text-white">
                          {metric.label}
                        </Label>
                      </div>
                      {metric.isFree && (
                        <span className="text-[10px] font-bold bg-emerald-500 text-white px-1.5 py-0.5 rounded-full">
                          +FREE
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#4880FF]">
                        ₹{metric.price.toFixed(2)}/{metric.label.toLowerCase()}
                      </span>
                      {qty > 0 && !metric.isFree && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          ₹{cost.toFixed(0)}
                        </span>
                      )}
                    </div>
                    <Input
                      type="number"
                      placeholder="0"
                      value={metricQuantities[metric.id] || ''}
                      onChange={e => handleQty(metric.id, e.target.value)}
                      disabled={metric.isFree}
                      className={`h-8 text-sm border-gray-200 dark:border-gray-700 ${
                        metric.isFree
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 text-gray-400 cursor-not-allowed'
                          : 'bg-white dark:bg-gray-800'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Campaign Schedule */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
              <Label className="text-sm font-semibold text-gray-900 dark:text-white block">
                Campaign Schedule
              </Label>

              <div className="grid grid-cols-2 gap-3">
                <MiniDatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={v => setStartDate(v)}
                />
                <MiniDatePicker
                  label="End Date"
                  value={endDate}
                  onChange={v => setEndDate(v)}
                />
              </div>

              <div className="flex items-center gap-3">
                <Label className="text-sm text-gray-600 dark:text-gray-400">Duration:</Label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDuration(d => Math.max(1, d - 1))}
                    className="w-7 h-7 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:border-[#4880FF] hover:text-[#4880FF] transition-all flex items-center justify-center text-sm font-bold"
                  >
                    −
                  </button>
                  <span className="font-semibold min-w-[64px] text-center text-sm text-gray-900 dark:text-white">
                    {duration} days
                  </span>
                  <button
                    type="button"
                    onClick={() => setDuration(d => d + 1)}
                    className="w-7 h-7 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:border-[#4880FF] hover:text-[#4880FF] transition-all flex items-center justify-center text-sm font-bold"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-gray-400 ml-auto">
                  {startDate} – {endDate}
                </span>
              </div>
            </div>

            {/* Price Summary */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Price Summary
                </p>
              </div>
              <div className="p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Base Rate</span>
                  <span className="font-medium text-gray-900 dark:text-white">₹{selectedAd.baseRate}/day</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Duration</span>
                  <span className="font-medium text-gray-900 dark:text-white">{duration} days</span>
                </div>

                <Separator className="my-2 bg-gray-100 dark:bg-gray-800" />

                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Base Subtotal</span>
                  <span className="font-semibold text-gray-900 dark:text-white">₹{baseTotal.toLocaleString()}</span>
                </div>

                {selectedAd.metrics.filter(m => !m.isFree && (metricQuantities[m.id] || 0) > 0).map(m => (
                  <div key={m.id} className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>{m.label} ({(metricQuantities[m.id] || 0).toLocaleString()} units)</span>
                    <span>₹{((metricQuantities[m.id] || 0) * m.price).toFixed(0)}</span>
                  </div>
                ))}

                {selectedAd.gstEnabled && (
                  <div className="flex justify-between text-gray-500 dark:text-gray-400">
                    <span>GST (18%)</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">₹{gst.toFixed(0)}</span>
                  </div>
                )}

                <Separator className="my-2 bg-gray-100 dark:bg-gray-800" />

                <div className="flex justify-between items-baseline pt-1">
                  <span className="font-semibold text-[#0a1128] dark:text-white">Total</span>
                  <span className="text-2xl font-bold text-[#dc2626]">
                    ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              {selectedAd.discountInfo && (
                <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border-t border-emerald-100 dark:border-emerald-800">
                  <TrendingDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    {selectedAd.discountInfo}
                  </p>
                </div>
              )}
            </div>

            {/* CTA */}
            <Button className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold">
              Request This Campaign
            </Button>
          </div>
        </div>
      </div>

      {/* About This Preview card */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <h4 className="font-semibold text-[#0a1128] dark:text-white mb-2">About This Preview</h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <li>• <strong className="text-gray-800 dark:text-gray-200">Interactive Calculator:</strong> Producers input target metrics and see real-time pricing</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Format Options:</strong> Multiple ad format previews for better visualization</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">FREE Bundling:</strong> Some metrics are included free to incentivize larger orders</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Campaign Scheduling:</strong> Select campaign duration with date-based pricing</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Transparent Pricing:</strong> Complete breakdown with base rate, GST, and discounts</li>
        </ul>
      </div>

      {/* Format Grouping Explanation */}
      <div className="rounded-xl border-l-4 border-amber-400 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-[#0a1128] dark:text-white mb-3">
              📌 How Format Grouping Works
            </h4>
            <div className="text-sm text-gray-700 dark:text-gray-300 space-y-3">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                <p className="font-semibold text-[#4880FF] mb-1">Agency Side (What You Do):</p>
                <p className="text-xs leading-relaxed">
                  You create <strong>individual ads</strong> one at a time. Each ad has ONE format:
                  <br />• Ad 1: &ldrquot;Instagram Feed Post&rdrquot; (Format: Feed Post)
                  <br />• Ad 2: &ldrquot;Instagram Story&rdrquot; (Format: Story)
                  <br />• Ad 3: &ldrquot;Instagram Reel&rdrquot; (Format: Reel)
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                <p className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Producer Side (Automatic Grouping):</p>
                <p className="text-xs leading-relaxed">
                  The <strong>marketplace backend automatically groups</strong> these 3 separate ads into ONE listing with 3 tabs:
                  <br />• Tab 1: Feed Post → shows Ad 1&apos;s pricing & metrics
                  <br />• Tab 2: Story → shows Ad 2&apos;s pricing & metrics
                  <br />• Tab 3: Reel → shows Ad 3&apos;s pricing & metrics
                </p>
              </div>
              <div className="flex items-start gap-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-100 dark:border-emerald-800">
                <span className="text-base leading-none mt-0.5">✓</span>
                <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                  <strong>You don&apos;t need to do anything special!</strong> Just create your individual ads normally.
                  The system handles grouping automatically based on platform + ad category matching.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}