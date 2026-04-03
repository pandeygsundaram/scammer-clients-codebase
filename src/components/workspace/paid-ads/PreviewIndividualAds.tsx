'use client';

import { useState, useEffect } from 'react';
import { Badge }   from '@/components/ui/badge';
import { Button }  from '@/components/ui/button';
import { Input }   from '@/components/ui/input';
import { Label }   from '@/components/ui/label';
import {
  Eye, MessageCircle, Share2, MousePointer, Download,
  UserPlus, AlertCircle, Calculator, TrendingDown, Heart, Bookmark,
  User, Flame, ChevronLeft, ChevronRight, Loader2, RefreshCw,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { paidAdsAPI, type PaidAd } from '@/lib/api/PaidAds/paidAdsAPI';

// ─── Metric icon map ──────────────────────────────────────────────────────────
// Replaces the hardcoded icon/color on each sampleAds.metrics entry.
// The API gives us metric names like "Likes", "Views", "Clicks" —
// we derive the icon + color from the name at render time.

const METRIC_ICON_MAP: Record<string, { icon: React.ElementType; color: string }> = {
  likes:           { icon: Heart,         color: '#E91E63' },
  like:            { icon: Heart,         color: '#E91E63' },
  comments:        { icon: MessageCircle, color: '#9C27B0' },
  comment:         { icon: MessageCircle, color: '#9C27B0' },
  shares:          { icon: Share2,        color: '#2196F3' },
  share:           { icon: Share2,        color: '#2196F3' },
  saves:           { icon: Bookmark,      color: '#FF9800' },
  save:            { icon: Bookmark,      color: '#FF9800' },
  profile_visits:  { icon: User,          color: '#4CAF50' },
  'profile visits':{ icon: User,          color: '#4CAF50' },
  views:           { icon: Eye,           color: '#F44336' },
  view:            { icon: Eye,           color: '#F44336' },
  impressions:     { icon: Eye,           color: '#FF5722' },
  clicks:          { icon: MousePointer,  color: '#3F51B5' },
  click:           { icon: MousePointer,  color: '#3F51B5' },
  conversions:     { icon: Download,      color: '#4CAF50' },
  subscribers:     { icon: UserPlus,      color: '#9C27B0' },
  subscriber:      { icon: UserPlus,      color: '#9C27B0' },
};

function getMetricMeta(name: string) {
  const key = name.toLowerCase().replace(/\s+/g, '_');
  return (
    METRIC_ICON_MAP[key] ||
    METRIC_ICON_MAP[name.toLowerCase()] ||
    { icon: Eye, color: '#4880FF' }
  );
}

// ─── Mini date picker (zero deps, identical to old component) ─────────────────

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
        return d.getFullYear() === viewYear && d.getMonth() === viewMonth ? d.getDate() : null;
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
          <div className="grid grid-cols-7 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-[10px] font-semibold text-gray-400 py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, i) =>
              day === null ? <div key={i} /> : (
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

  // ── API state ───────────────────────────────────────────────────────────────
  const [ads,        setAds]        = useState<PaidAd[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [selectedAd, setSelectedAd] = useState<PaidAd | null>(null);

  // ── Calculator state (same as old component) ────────────────────────────────
  const [metricQuantities, setMetricQuantities] = useState<Record<string, number>>({});
  const [duration,         setDuration]         = useState(7);
  const [startDate,        setStartDate]        = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate,          setEndDate]          = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toISOString().split('T')[0];
  });

  // ── Fetch ads from real API ─────────────────────────────────────────────────
  const fetchAds = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await paidAdsAPI.list();
      setAds(data);
      if (data.length > 0) {
        setSelectedAd(data[0]);
        setMetricQuantities({});
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load ads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAds(); }, []);

  // Refresh when CreateAd fires paid-ads:refresh (same pattern as ListIndividualAds)
  useEffect(() => {
    const handler = () => fetchAds();
    window.addEventListener('paid-ads:refresh', handler);
    return () => window.removeEventListener('paid-ads:refresh', handler);
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleAdChange = (ad: PaidAd) => {
    setSelectedAd(ad);
    setMetricQuantities({});
  };

  const handleQty = (id: string, val: string) =>
    setMetricQuantities(p => ({ ...p, [id]: parseInt(val) || 0 }));

  // ── Cost calculator ─────────────────────────────────────────────────────────
  const calculateTotal = () => {
    if (!selectedAd) return { subtotal: 0, gst: 0, total: 0, baseTotal: 0 };
    const baseRate = Number(selectedAd.base_price) || 0;
    let subtotal   = baseRate * duration;

    selectedAd.engagement_matrics.forEach(m => {
      const key  = m.id ?? m.matrics.id;
      subtotal  += (metricQuantities[key] || 0) * Number(m.base_price);
    });

    const gstRate = selectedAd.tax ? selectedAd.tax / 100 : 0;
    const gst     = subtotal * gstRate;
    return { subtotal, gst, total: subtotal + gst, baseTotal: baseRate * duration };
  };

  const { gst, total, baseTotal } = calculateTotal();

  // Ads on the same platform → shown as "related format" tabs
  // This is the exact same grouping logic the old component did with relatedFormats[]
  const relatedFormats = selectedAd
    ? ads.filter(a => a.platform.id === selectedAd.platform.id)
    : [];

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#4880FF] mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading marketplace preview…</p>
        </div>
      </div>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50 dark:bg-red-900/10">
        <AlertCircle className="h-4 w-4 text-red-500" />
        <AlertDescription className="ml-2 text-red-700 dark:text-red-400 flex items-center justify-between">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={fetchAds} className="ml-4 border-red-300 text-red-600 hover:bg-red-50">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // ── Empty ───────────────────────────────────────────────────────────────────
  if (ads.length === 0 || !selectedAd) {
    return (
      <div className="space-y-4">
        <Alert className="border-l-4 border-[#4880FF] bg-[#4880FF]/5 dark:bg-[#4880FF]/10">
          <AlertCircle className="h-4 w-4 text-[#4880FF]" />
          <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
            <strong className="text-gray-900 dark:text-white">Marketplace Preview:</strong>{' '}
            This is exactly how producers will see your ad placements in the CineArtery marketplace.
          </AlertDescription>
        </Alert>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm p-16 text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No ads to preview yet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Create your first individual ad — it will appear here exactly as producers will see it.
          </p>
        </div>
      </div>
    );
  }

  const baseRate = Number(selectedAd.base_price) || 0;

  // ─────────────────────────────────────────────────────────────────────────────
  // FULL PREVIEW — identical JSX/CSS structure to the old component.
  // Every "OLD → NEW" swap is noted inline.
  // ─────────────────────────────────────────────────────────────────────────────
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-[#0a1128] dark:text-white">
            Ad Marketplace Preview
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Producer&apos;s interactive view of your ad placements
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchAds} className="border-gray-200 dark:border-gray-700">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {/* ── Ad Selector cards ──
          OLD: sampleAds.map(ad => ...) with ad.id, ad.name, ad.platform, ad.platformSubtitle, ad.adCategory, ad.baseRate
          NEW: ads.map(ad => ...)  with ad.id, ad.name, ad.platform.name, ad.ad_format.name, ad.category.name, ad.base_price
      */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {ads.slice(0, 6).map(ad => (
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
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-[#0a1128] dark:text-white line-clamp-1">
                  {ad.name}
                </h4>
                {/* OLD: ad.platform • ad.platformSubtitle  |  NEW: ad.platform.name • ad.ad_format.name */}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {ad.platform.name} • {ad.ad_format.name}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              {/* OLD: ad.adCategory  |  NEW: ad.category.name */}
              <Badge variant="outline" className="text-[10px] py-0">{ad.category.name}</Badge>
              {/* OLD: ad.baseRate  |  NEW: Number(ad.base_price) */}
              <span className="font-bold text-[#4880FF]">
                ₹{Number(ad.base_price).toLocaleString('en-IN')}/day
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* ── Main Preview Card ── */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">

        {/* Card Header */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#0a1128] dark:text-white">{selectedAd.name}</h3>
            {/* OLD: selectedAd.platform • selectedAd.platformSubtitle  |  NEW: platform.name • ad_format.name */}
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {selectedAd.platform.name} • {selectedAd.ad_format.name}
            </p>
          </div>
          {/* OLD: selectedAd.campaignType (hardcoded)  |  NEW: always "CPE Model" — same as old default */}
          <Badge className="bg-[#4880FF]/10 text-[#4880FF] border-0 font-semibold">
            CPE Model
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2">

          {/* ── LEFT: Campaign Overview ── */}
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
                    {/* OLD: selectedAd.platform.charAt(0)  |  NEW: selectedAd.platform.name.charAt(0) */}
                    {selectedAd.platform.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    {/* OLD: selectedAd.platform + selectedAd.format + " Campaign"  |  NEW: platform.name + ad_format.name */}
                    <h4 className="font-semibold text-sm text-[#0a1128] dark:text-white">
                      {selectedAd.platform.name} — {selectedAd.ad_format.name}
                    </h4>
                    {/* OLD: selectedAd.campaignType  |  NEW: selectedAd.category.name */}
                    <p className="text-xs text-gray-500 dark:text-gray-400">{selectedAd.category.name}</p>
                  </div>
                </div>
                {/* OLD: selectedAd.description (always had a value)  |  NEW: may be empty */}
                {selectedAd.description ? (
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {selectedAd.description}
                  </p>
                ) : (
                  <p className="text-xs text-gray-400 italic">No description provided.</p>
                )}
              </div>
            </div>

            {/* ── Format Tabs ──
                OLD: selectedAd.relatedFormats[] (hardcoded string array) as Tabs, selectedFormat as value
                NEW: relatedFormats (other ads on same platform) as Tabs, value = ad.id
                     Switching a tab switches the entire selectedAd so pricing updates too.
            */}
            <div>
              <Label className="text-sm font-semibold text-gray-900 dark:text-white mb-3 block">
                Ad Format Preview
              </Label>

              {relatedFormats.length > 1 ? (
                <Tabs
                  value={selectedAd.id}
                  onValueChange={id => {
                    const ad = relatedFormats.find(a => a.id === id);
                    if (ad) handleAdChange(ad);
                  }}
                >
                  <TabsList
                    className="w-full bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-4 flex flex-wrap h-auto gap-1"
                  >
                    {relatedFormats.map(ad => (
                      <TabsTrigger
                        key={ad.id}
                        value={ad.id}
                        className="flex-1 text-xs rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm data-[state=active]:text-[#4880FF] data-[state=active]:font-semibold whitespace-nowrap"
                      >
                        {ad.ad_format.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {relatedFormats.map(ad => (
                    <TabsContent key={ad.id} value={ad.id}>
                      <div className="rounded-xl border-2 border-dashed border-[#4880FF]/30 bg-[#4880FF]/5 dark:bg-[#4880FF]/10 p-8 text-center">
                        {ad.image ? (
                          <img src={ad.image} alt={ad.name} className="w-full h-40 object-cover rounded-lg" />
                        ) : (
                          <>
                            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center bg-[#4880FF]/20">
                              <Eye className="w-8 h-8 text-[#4880FF]" />
                            </div>
                            <p className="font-semibold text-sm mb-1 text-[#0a1128] dark:text-white">
                              {ad.ad_format.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {ad.platform.name} placement
                            </p>
                          </>
                        )}
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              ) : (
                // Single format on this platform — plain preview box, same look
                <div className="rounded-xl border-2 border-dashed border-[#4880FF]/30 bg-[#4880FF]/5 dark:bg-[#4880FF]/10 p-8 text-center">
                  {selectedAd.image ? (
                    <img src={selectedAd.image} alt={selectedAd.name} className="w-full h-40 object-cover rounded-lg" />
                  ) : (
                    <>
                      <div className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center bg-[#4880FF]/20">
                        <Eye className="w-8 h-8 text-[#4880FF]" />
                      </div>
                      <p className="font-semibold text-sm mb-1 text-[#0a1128] dark:text-white">
                        {/* OLD: selectedAd.previewType  |  NEW: selectedAd.ad_format.name */}
                        {selectedAd.ad_format.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedAd.platform.name} placement
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Engagement reaction row — purely cosmetic, identical to old */}
              <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                {([Heart, MessageCircle, Share2] as React.ElementType[]).map((Icon, i) => (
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

          {/* ── RIGHT: Pricing Calculator ── */}
          <div className="p-6 space-y-5">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#4880FF]" />
                <h4 className="font-semibold text-[#0a1128] dark:text-white">Pricing Calculator</h4>
              </div>
              {/* OLD: hardcoded "Volume discounts + FREE bundles"
                  NEW: only show if smart_bundling_enabled from API */}
              {selectedAd.smart_bundling_enabled && (
                <span className="text-xs font-medium text-[#4880FF] bg-[#4880FF]/10 px-2.5 py-1 rounded-full">
                  Smart Bundling ON
                </span>
              )}
            </div>

            {/* Volume pricing alert
                OLD: selectedAd.volumePricing.enabled (hardcoded)
                NEW: selectedAd.smart_bundling_enabled from API */}
            {selectedAd.smart_bundling_enabled && (
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-3">
                <Flame className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">
                    Volume-Based Pricing + Smart Bundling
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-500 leading-relaxed">
                    Order more, pay less! Prices automatically decrease as volume increases.
                  </p>
                </div>
              </div>
            )}

            <Label className="text-sm font-semibold text-gray-900 dark:text-white block">
              Target Engagement Metrics
            </Label>

            {/* ── Metrics grid ──
                OLD: selectedAd.metrics[] with hardcoded icon, color, isFree, price
                NEW: selectedAd.engagement_matrics[] from API
                     - icon/color → getMetricMeta(metric.matrics.name)
                     - isFree removed (API does not have this concept)
                     - price → Number(metric.base_price)
                     - volume_discount[] shown as tier highlight when qty is in range
            */}
            {selectedAd.engagement_matrics.length === 0 ? (
              <p className="text-sm text-gray-400 italic">No engagement metrics configured for this ad.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {selectedAd.engagement_matrics.map(metric => {
                  const key        = metric.id ?? metric.matrics.id;
                  const metricName = metric.matrics.name;
                  const { icon: Icon, color } = getMetricMeta(metricName);
                  const qty   = metricQuantities[key] || 0;
                  const price = Number(metric.base_price);
                  const cost  = qty * price;

                  const hasTiers = metric.volume_discount && metric.volume_discount.length > 0;
                  const activeTier = hasTiers
                    ? metric.volume_discount.find(
                        d => qty >= d.from_quantity && qty <= d.to_quantity
                      )
                    : null;

                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3 space-y-2 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" style={{ color }} />
                          <Label className="text-xs font-semibold text-gray-900 dark:text-white">
                            {metricName}
                          </Label>
                        </div>
                        {hasTiers && (
                          <span className="text-[10px] font-bold bg-emerald-500 text-white px-1.5 py-0.5 rounded-full">
                            Vol. Disc.
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#4880FF]">
                          ₹{price.toFixed(2)}/{metricName.toLowerCase()}
                        </span>
                        {qty > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            ₹{cost.toFixed(0)}
                          </span>
                        )}
                      </div>

                      <Input
                        type="number"
                        placeholder="0"
                        min={metric.min_order || 1}
                        value={metricQuantities[key] || ''}
                        onChange={e => handleQty(key, e.target.value)}
                        className="h-8 text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                      />

                      {metric.min_order > 0 && (
                        <p className="text-[10px] text-gray-400">Min. order: {metric.min_order}</p>
                      )}

                      {/* Highlight active volume-discount tier */}
                      {activeTier && (
                        <div className="text-[10px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-semibold px-1.5 py-0.5 rounded flex justify-between">
                          <span>{activeTier.from_quantity}–{activeTier.to_quantity} units</span>
                          <span>{activeTier.discount_percentage}% off</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Campaign Schedule — identical to old */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
              <Label className="text-sm font-semibold text-gray-900 dark:text-white block">
                Campaign Schedule
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <MiniDatePicker label="Start Date" value={startDate} onChange={setStartDate} />
                <MiniDatePicker label="End Date"   value={endDate}   onChange={setEndDate}   />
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
                <span className="text-xs text-gray-400 ml-auto">{startDate} – {endDate}</span>
              </div>
            </div>

            {/* ── Price Summary — same layout as old ── */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Price Summary
                </p>
              </div>
              <div className="p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Base Rate</span>
                  {/* OLD: selectedAd.baseRate  |  NEW: baseRate (Number(selectedAd.base_price)) */}
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₹{baseRate.toLocaleString('en-IN')}/day
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Duration</span>
                  <span className="font-medium text-gray-900 dark:text-white">{duration} days</span>
                </div>

                <Separator className="my-2 bg-gray-100 dark:bg-gray-800" />

                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Base Subtotal</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    ₹{baseTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Per-metric line items — only shown when qty > 0 */}
                {selectedAd.engagement_matrics
                  .filter(m => (metricQuantities[m.id ?? m.matrics.id] || 0) > 0)
                  .map(m => {
                    const key  = m.id ?? m.matrics.id;
                    const qty  = metricQuantities[key] || 0;
                    const cost = qty * Number(m.base_price);
                    return (
                      <div key={key} className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>{m.matrics.name} ({qty.toLocaleString()} units)</span>
                        <span>₹{cost.toFixed(0)}</span>
                      </div>
                    );
                  })
                }

                {/* OLD: selectedAd.gstEnabled ? 18% hardcoded  |  NEW: selectedAd.tax from API */}
                {selectedAd.tax > 0 && (
                  <div className="flex justify-between text-gray-500 dark:text-gray-400">
                    <span>GST ({selectedAd.tax}%)</span>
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

              {/* OLD: selectedAd.discountInfo (hardcoded string)
                  NEW: shown only when smart_bundling_enabled — same green banner */}
              {selectedAd.smart_bundling_enabled && (
                <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border-t border-emerald-100 dark:border-emerald-800">
                  <TrendingDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Smart bundling active — volume discounts apply automatically
                  </p>
                </div>
              )}
            </div>

            {/* CTA — identical */}
            <Button className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold">
              Request This Campaign
            </Button>
          </div>
        </div>
      </div>

      {/* About This Preview — identical */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <h4 className="font-semibold text-[#0a1128] dark:text-white mb-2">About This Preview</h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <li>• <strong className="text-gray-800 dark:text-gray-200">Live Data:</strong> All ads shown here are pulled in real-time from the API</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Interactive Calculator:</strong> Producers input target metrics and see real-time pricing</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Format Options:</strong> Multiple ad format previews grouped by platform automatically</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Campaign Scheduling:</strong> Select campaign duration with date-based pricing</li>
          <li>• <strong className="text-gray-800 dark:text-gray-200">Transparent Pricing:</strong> Complete breakdown with base rate, GST, and per-metric costs</li>
        </ul>
      </div>

      {/* Format Grouping Explanation — identical */}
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
                  <br />• Ad 1: &quot;Instagram Feed Post&quot; (Format: Feed Post)
                  <br />• Ad 2: &quot;Instagram Story&quot; (Format: Story)
                  <br />• Ad 3: &quot;Instagram Reel&quot; (Format: Reel)
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                <p className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Producer Side (Automatic Grouping):</p>
                <p className="text-xs leading-relaxed">
                  The <strong>marketplace backend automatically groups</strong> these 3 separate ads into ONE listing with 3 tabs:
                  <br />• Tab 1: Feed Post → shows Ad 1&apos;s pricing &amp; metrics
                  <br />• Tab 2: Story → shows Ad 2&apos;s pricing &amp; metrics
                  <br />• Tab 3: Reel → shows Ad 3&apos;s pricing &amp; metrics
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
