// components/hoarding/HoardingPageClient.tsx

'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { HoardingCard } from '@/components/hoarding/HoardingCard';
import { DetailDrawer } from '@/components/hoarding/DetailDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { ProducerHoardingUI } from '@/types/hoarding-producer';
import {
  hoardingProducerAPI,
  ProducerBillboardListItem,
  ProducerCity,
  ProducerMediaType,
} from '@/lib/api/hoardingProducer';
import Image from 'next/image';
import {
  ChevronDown, ChevronRight, Search, X, LayoutGrid, List,
  Loader2, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

// Import category images — used as fallback thumbnails for media types
import categoryAll from '@/public/hoarding/category-all.jpg';
import categoryHoarding from '@/public/hoarding/category-hoarding.jpg';
import categoryBusShelter from '@/public/hoarding/category-bus-shelter.jpg';
import categoryDigitalOoh from '@/public/hoarding/category-digital-ooh.jpg';
import categoryDigitalBus from '@/public/hoarding/category-digital-bus.jpg';
import categorySkywalk from '@/public/hoarding/category-skywalk.jpg';
import categoryPoleKiosk from '@/public/hoarding/category-pole-kiosk.jpg';
import categoryMetroPillar from '@/public/hoarding/category-metro-pillar.jpg';
import categoryMetroStation from '@/public/hoarding/category-metro-station.jpg';
import categoryRailway from '@/public/hoarding/category-railway.jpg';
import { StaticImageData } from 'next/image';

interface HoardingPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

// ─── Map media type name → category image ─────────────

const mediaTypeImageMap: Record<string, StaticImageData> = {
  'hoarding': categoryHoarding,
  'bus shelter': categoryBusShelter,
  'digital ooh': categoryDigitalOoh,
  'digital bus shelter': categoryDigitalBus,
  'sky walk ad': categorySkywalk,
  'skywalk ad': categorySkywalk,
  'pole kiosk': categoryPoleKiosk,
  'metro pillar ad': categoryMetroPillar,
  'metro station': categoryMetroStation,
  'railway station': categoryRailway,
  'gantry': categoryHoarding,
  'unipole': categoryHoarding,
  'skysign': categoryHoarding,
  'pylon': categoryHoarding,
  'wall mounted': categoryHoarding,
};

function getMediaTypeImage(name: string): StaticImageData {
  return mediaTypeImageMap[name.toLowerCase()] || categoryHoarding;
}

// ─── Transform API → UI ───────────────────────────────

function formatImpression(n: number): string {
  if (!n || n === 0) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}M/day`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K/day`;
  return `${n}/day`;
}

function makeCompanyShort(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function transformBillboard(bb: ProducerBillboardListItem): ProducerHoardingUI {
  const loc = bb.location_details;
  const price = bb.price_details && !('error' in bb.price_details) ? bb.price_details : null;
  const hasError = bb.price_details && 'error' in bb.price_details;
  const w = parseFloat(bb.width || '0');
  const h = parseFloat(bb.height || '0');
  const basePrice = parseFloat(bb.base_price || '0');

  return {
    id: bb.id,
    name: bb.name || 'Untitled Billboard',
    description: bb.description || '',
    type: loc?.area_type?.name || 'Hoarding',
    litType: '—',
    category: bb.media_type?.name?.toLowerCase().replace(/\s+/g, '-') || 'hoarding',
    mediaTypeId: bb.media_type?.id || '',
    mediaTypeName: bb.media_type?.name || 'Hoarding',
    location: loc ? `${loc.area}, ${loc.city.name}` : '',
    city: loc?.city?.name || '',
    cityId: loc?.city?.id || '',
    state: loc?.state?.name || '',
    stateId: loc?.state?.id || '',
    address: loc?.address_1 || '',
    landmark: loc?.landmark || '',
    latitude: parseFloat(loc?.latitude || '0'),
    longitude: parseFloat(loc?.longitude || '0'),
    areaType: loc?.area_type?.name || '',
    company: bb.media?.name || 'Unknown Agency',
    companyImage: bb.media?.image || null,
    companyShort: makeCompanyShort(bb.media?.name || 'UA'),
    verified: true,
    size: w > 0 && h > 0 ? `${w}x${h} ft` : '',
    width: w,
    height: h,
    totalArea: parseFloat(bb.total_area || '0'),
    impressions: loc?.daily_impression ? formatImpression(loc.daily_impression) : '—',
    dailyImpressions: loc?.daily_impression || 0,
    monthlyImpressions: loc?.monthly_impression || 0,
    yearlyImpressions: loc?.yearly_impression || 0,
    trafficDensity: loc?.traffic_density || '',
    price: basePrice,
    priceDetails: {
      exampleDays: price?.example_days || 0,
      baseRental: price?.base_rental || 0,
      baseRentalTotal: price?.base_rental_total || 0,
      discountPercentage: price?.discount_percentage || 0,
      discount: price?.discount || 0,
      printingAmount: price?.printing_amount || 0,
      printingTotal: price?.printing_total || 0,
      installation: price?.installation || 0,
      maintenance: price?.maintenance || 0,
      subTotal: price?.sub_total || 0,
      taxPercentage: price?.tax_percentage || 0,
      taxAmount: price?.tax_amount || 0,
      grandTotal: price?.grand_total || 0,
      durationPricing: price?.duration_pricing?.map((d) => ({
        id: d.id,
        days: d.days,
        discountPercentage: parseFloat(d.discount_percentage),
      })),
      hasError: !!hasError,
      errorMessage: hasError ? (bb.price_details as any).error : undefined,
    },
    available: (bb.current_status || '').toLowerCase() === 'available',
    status: bb.current_status || 'Unknown',
    image: bb.media_files?.[0]?.file || bb.media?.image || '',
    mediaFiles: bb.media_files?.map((f) => ({ id: f.id || '', file: f.file })) || [],
    createdAt: bb.created_at || '',
  };
}

// ─── Main Content ─────────────────────────────────────

function HoardingPageContent({ movieId, movieName, userName, userEmail }: HoardingPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);

  // Data states
  const [hoardings, setHoardings] = useState<ProducerHoardingUI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiCities, setApiCities] = useState<ProducerCity[]>([]);
  const [apiMediaTypes, setApiMediaTypes] = useState<ProducerMediaType[]>([]);

  // UI states
  const [selectedMediaTypeId, setSelectedMediaTypeId] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedHoarding, setSelectedHoarding] = useState<ProducerHoardingUI | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Filter states
  const [selectedCityIds, setSelectedCityIds] = useState<string[]>([]);
  const [selectedCityName, setSelectedCityName] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedImpressions, setSelectedImpressions] = useState('');
  const [selectedLitType, setSelectedLitType] = useState('');
  const [selectedSpecs, setSelectedSpecs] = useState('');

  // ─── Load Cities + Media Types ────────────────────

  useEffect(() => {
    (async () => {
      try {
        const [cities, mediaTypes] = await Promise.all([
          hoardingProducerAPI.getCities(),
          hoardingProducerAPI.getMediaTypes(),
        ]);
        setApiCities(cities);
        setApiMediaTypes(mediaTypes);
      } catch (e) {
        console.error('Failed to load filter data:', e);
      }
    })();
  }, []);

  // ─── Load Billboards ─────────────────────────────

  useEffect(() => {
    loadBillboards();
  }, [selectedCityIds]);

  const loadBillboards = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const params: any = {};
      if (selectedCityIds.length > 0) params.city = selectedCityIds;
      const response = await hoardingProducerAPI.getBillboardListing(params);
      setHoardings(response.results.map(transformBillboard));
    } catch (e: any) {
      console.error('Failed to load billboards:', e);
      setError(e.message || 'Failed to load billboards');
      setHoardings([]);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Handle City Filter ───────────────────────────

  const handleCityChange = (value: string) => {
    setSelectedCityName(value);
    if (!value) {
      setSelectedCityIds([]);
    } else {
      const city = apiCities.find((c) => c.name === value);
      if (city) setSelectedCityIds([city.id]);
    }
  };

  // ─── Client-side Filtering ────────────────────────

  const filteredHoardings = useMemo(() => {
    let result = [...hoardings];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.location.toLowerCase().includes(q) ||
          h.company.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q)
      );
    }

    // Media type category filter
    if (selectedMediaTypeId !== 'all') {
      result = result.filter((h) => h.mediaTypeId === selectedMediaTypeId);
    }

    if (selectedStatus) {
      result = result.filter((h) => h.status.toLowerCase() === selectedStatus.toLowerCase());
    }

    if (selectedPrice) {
      const [min, max] = selectedPrice.split('-').map(Number);
      result = result.filter((h) => h.price >= min && (max ? h.price <= max : true));
    }

    if (selectedImpressions) {
      const [min, max] = selectedImpressions.split('-').map(Number);
      result = result.filter((h) => h.dailyImpressions >= min && (max ? h.dailyImpressions <= max : true));
    }

    if (selectedLitType) {
      result = result.filter((h) => h.litType.toLowerCase().includes(selectedLitType.toLowerCase()));
    }

    if (selectedSpecs) {
      result = result.filter((h) => h.size === selectedSpecs);
    }

    return result;
  }, [hoardings, searchQuery, selectedMediaTypeId, selectedStatus, selectedPrice, selectedImpressions, selectedLitType, selectedSpecs]);

  // ─── Group by media type ──────────────────────────

  const groupedByMediaType = useMemo(() => {
    return filteredHoardings.reduce((acc, h) => {
      const key = h.mediaTypeName || 'Other';
      if (!acc[key]) acc[key] = [];
      acc[key].push(h);
      return acc;
    }, {} as Record<string, ProducerHoardingUI[]>);
  }, [filteredHoardings]);

  // ─── Compare ──────────────────────────────────────

  const handleAddToCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id);
      if (prev.length >= 4) {
        toast.error('Maximum 4 billboards can be compared');
        return prev;
      }
      toast.success('Added to compare');
      return [...prev, id];
    });
  };

  // ─── Active filter chips ──────────────────────────

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (selectedCityName) activeChips.push({ label: selectedCityName, onRemove: () => handleCityChange('') });
  if (selectedMediaTypeId !== 'all') {
    const mt = apiMediaTypes.find((m) => m.id === selectedMediaTypeId);
    activeChips.push({ label: mt?.name || 'Category', onRemove: () => setSelectedMediaTypeId('all') });
  }
  if (selectedPrice) {
    const priceLabels: Record<string, string> = { '0-5000': 'Under ₹5k', '5000-15000': '₹5k - ₹15k', '15000-30000': '₹15k - ₹30k', '30000-50000': '₹30k+' };
    activeChips.push({ label: priceLabels[selectedPrice] || selectedPrice, onRemove: () => setSelectedPrice('') });
  }
  if (selectedLitType) activeChips.push({ label: selectedLitType, onRemove: () => setSelectedLitType('') });
  if (selectedSpecs) activeChips.push({ label: selectedSpecs, onRemove: () => setSelectedSpecs('') });
  if (selectedImpressions) {
    const impLabels: Record<string, string> = { '0-50000': 'Under 50k', '50000-100000': '50k-100k', '100000-500000': '100k-500k', '500000-10000000': '500k+' };
    activeChips.push({ label: impLabels[selectedImpressions] || selectedImpressions, onRemove: () => setSelectedImpressions('') });
  }
  if (selectedStatus) activeChips.push({ label: selectedStatus, onRemove: () => setSelectedStatus('') });

  const clearAllFilters = () => {
    setSelectedCityName(''); setSelectedCityIds([]);
    setSelectedMediaTypeId('all');
    setSelectedPrice(''); setSelectedStatus('');
    setSelectedImpressions(''); setSelectedLitType('');
    setSelectedSpecs(''); setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />

      <TopBar
        sidebarExpanded={sidebarExpanded}
        onCloseSubmenu={() => setSubmenuOpen(false)}
        onToggleSubmenu={() => setSubmenuOpen((p) => !p)}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Hoarding Advertising"
        searchPlaceholder="Search billboards..."
        showFilters={false}
      />

      <motion.div
        className="min-h-screen"
        animate={{ marginLeft: sidebarExpanded ? 480 : 220 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[108px]">
          <main className="relative">

            {/* ─── Results Header ─── */}
            <div className="bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-6 py-4 shadow-sm">

              {/* Headline */}
              <div className="mb-3">
                <h2 className="text-xl font-bold text-zinc-900">Prime Outdoor Inventory</h2>
                <p className="text-sm text-zinc-500 mt-1">
                  Explore our premium selection of hoardings, billboards, and digital screens across top cities.
                </p>
              </div>

              {/* Category Circles — from API media types */}
              <div className="flex items-center gap-4 overflow-x-auto pb-3 -mx-6 px-6 scrollbar-hide mb-3">
                {/* "All" option */}
                <button
                  onClick={() => setSelectedMediaTypeId('all')}
                  className="flex flex-col items-center gap-2 min-w-[80px] group"
                >
                  <div className={`w-16 h-16 rounded-full p-0.5 border-2 transition-all shadow-sm group-hover:shadow-md ${
                    selectedMediaTypeId === 'all'
                      ? 'border-[#4880FF]'
                      : 'border-transparent group-hover:border-zinc-200'
                  }`}>
                    <div className="w-full h-full rounded-full overflow-hidden relative bg-zinc-100">
                      <Image
                        src={categoryAll}
                        alt="All Ad Format"
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {selectedMediaTypeId === 'all' && (
                        <div className="absolute inset-0 bg-[#4880FF]/10" />
                      )}
                    </div>
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap ${
                    selectedMediaTypeId === 'all' ? 'text-[#4880FF]' : 'text-zinc-700'
                  }`}>
                    All Ad Format
                  </span>
                </button>

                {/* Media type options from API */}
                {apiMediaTypes.map((mt) => (
                  <button
                    key={mt.id}
                    onClick={() => setSelectedMediaTypeId(
                      selectedMediaTypeId === mt.id ? 'all' : mt.id
                    )}
                    className="flex flex-col items-center gap-2 min-w-[80px] group"
                  >
                    <div className={`w-16 h-16 rounded-full p-0.5 border-2 transition-all shadow-sm group-hover:shadow-md ${
                      selectedMediaTypeId === mt.id
                        ? 'border-[#4880FF]'
                        : 'border-transparent group-hover:border-zinc-200'
                    }`}>
                      <div className="w-full h-full rounded-full overflow-hidden relative bg-zinc-100">
                        <Image
                          src={getMediaTypeImage(mt.name)}
                          alt={mt.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        {selectedMediaTypeId === mt.id && (
                          <div className="absolute inset-0 bg-[#4880FF]/10" />
                        )}
                      </div>
                    </div>
                    <span className={`text-xs font-medium whitespace-nowrap ${
                      selectedMediaTypeId === mt.id ? 'text-[#4880FF]' : 'text-zinc-700'
                    }`}>
                      {mt.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Quick Filters Bar */}
              <div className="flex items-center gap-3 overflow-x-auto pb-1 -mx-6 px-6 scrollbar-hide">
                <span className="text-zinc-800 font-semibold whitespace-nowrap pl-1 text-sm">
                  {filteredHoardings.length} Hoardings Available
                </span>

                <div className="w-px h-6 bg-zinc-200 flex-shrink-0 mx-1" />

                {/* City Filter */}
                <div className="relative flex-shrink-0">
                  <select
                    className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50/50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[120px]"
                    value={selectedCityName}
                    onChange={(e) => handleCityChange(e.target.value)}
                  >
                    <option value="">All Cities</option>
                    {apiCities.map((city) => (
                      <option key={city.id} value={city.name}>{city.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </div>

                {/* Price Filter */}
                <div className="relative flex-shrink-0">
                  <select
                    className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50/50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[130px]"
                    value={selectedPrice}
                    onChange={(e) => setSelectedPrice(e.target.value)}
                  >
                    <option value="">Any Price</option>
                    <option value="0-5000">Under ₹5k</option>
                    <option value="5000-15000">₹5k - ₹15k</option>
                    <option value="15000-30000">₹15k - ₹30k</option>
                    <option value="30000-50000">₹30k+</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </div>

                {/* LIT Type */}
                <div className="relative flex-shrink-0">
                  <select
                    className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50/50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[110px]"
                    value={selectedLitType}
                    onChange={(e) => setSelectedLitType(e.target.value)}
                  >
                    <option value="">LIT Type</option>
                    <option value="Front LIT">Front LIT</option>
                    <option value="Back LIT">Back LIT</option>
                    <option value="Non-LIT">Non-LIT</option>
                    <option value="Digital">Digital</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </div>

                {/* Specifications */}
                <div className="relative flex-shrink-0">
                  <select
                    className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50/50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[130px]"
                    value={selectedSpecs}
                    onChange={(e) => setSelectedSpecs(e.target.value)}
                  >
                    <option value="">Specifications</option>
                    <option value="20x10 ft">20x10 ft</option>
                    <option value="30x15 ft">30x15 ft</option>
                    <option value="40x20 ft">40x20 ft</option>
                    <option value="60x20 ft">60x20 ft</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </div>

                {/* Impressions */}
                <div className="relative flex-shrink-0">
                  <select
                    className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50/50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[140px]"
                    value={selectedImpressions}
                    onChange={(e) => setSelectedImpressions(e.target.value)}
                  >
                    <option value="">Any Impressions</option>
                    <option value="0-50000">Under 50k</option>
                    <option value="50000-100000">50k - 100k</option>
                    <option value="100000-500000">100k - 500k</option>
                    <option value="500000-10000000">500k+</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </div>

                {/* Status */}
                <div className="relative flex-shrink-0">
                  <select
                    className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50/50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[120px]"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    <option value="">All Status</option>
                    <option value="Available">Available</option>
                    <option value="Under Construction">Under Construction</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </div>

                {/* Compare */}
                {compareIds.length > 0 && (
                  <button
                    onClick={() => toast.success(`Comparing ${compareIds.length} billboards`)}
                    className="flex-shrink-0 px-3 py-1.5 bg-[#4880FF] text-white rounded-lg text-sm font-medium hover:bg-[#3a6be0] transition-colors"
                  >
                    Compare ({compareIds.length})
                  </button>
                )}

                {/* View Mode */}
                <div className="ml-auto pl-2 flex-shrink-0">
                  <div className="flex items-center gap-1 bg-zinc-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-sm font-medium transition-all ${
                        viewMode === 'grid' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grid</span>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-sm font-medium transition-all ${
                        viewMode === 'list' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>List</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-3">
                  {activeChips.map((chip) => (
                    <span
                      key={chip.label}
                      className="flex items-center gap-1 px-2.5 py-1 bg-white text-[#4880FF] text-xs font-medium rounded-full border border-blue-200 shadow-sm hover:border-blue-300 transition-colors"
                    >
                      {chip.label}
                      <button onClick={chip.onRemove} className="hover:text-blue-800 ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <button
                    onClick={clearAllFilters}
                    className="text-sm text-[#4880FF] hover:text-zinc-900 flex items-center gap-1 whitespace-nowrap px-2 py-1 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Clear filters
                  </button>
                </div>
              )}
            </div>

            {/* ─── Main Content Area ─── */}
            <div className="px-6 py-6">

              {/* Loading */}
              {isLoading && (
                <div className="flex items-center justify-center py-24">
                  <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#4880FF] mx-auto mb-4" />
                    <p className="text-sm text-zinc-500">Loading billboards...</p>
                  </div>
                </div>
              )}

              {/* Error */}
              {error && !isLoading && (
                <div className="flex items-center justify-center py-24">
                  <div className="text-center max-w-md">
                    <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-4" />
                    <p className="text-sm text-red-600 font-medium mb-2">Failed to load billboards</p>
                    <p className="text-xs text-zinc-500 mb-4">{error}</p>
                    <button
                      onClick={loadBillboards}
                      className="px-4 py-2 bg-[#4880FF] text-white text-sm font-medium rounded-lg hover:bg-[#3a6be0] transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              {/* Content - Grouped by Media Type */}
              {!isLoading && !error && (
                <>
                  {Object.entries(groupedByMediaType).map(([mediaTypeName, items]) => (
                    <div key={mediaTypeName} className="mb-8">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-bold text-zinc-900">{mediaTypeName}</h3>
                          <span className="text-xs font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                            {items.length} {items.length === 1 ? 'location' : 'locations'}
                          </span>
                        </div>
                        <button className="flex items-center gap-1 text-[#4880FF] text-sm font-medium hover:text-[#3a6be0] transition-colors">
                          View All <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div
                        className={`grid gap-4 ${
                          sidebarExpanded
                            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'
                        }`}
                      >
                        {items.map((h, index) => (
                          <motion.div
                            key={h.id}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04, duration: 0.3 }}
                          >
                            <HoardingCard hoarding={h} onClick={() => setSelectedHoarding(h)} />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Empty */}
                  {filteredHoardings.length === 0 && (
                    <div className="text-center py-20">
                      <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="w-7 h-7 text-zinc-400" />
                      </div>
                      <p className="text-zinc-600 font-medium mb-1">No billboards found</p>
                      <p className="text-sm text-zinc-400 mb-4">Try adjusting your filters or search query.</p>
                      <button
                        onClick={clearAllFilters}
                        className="text-sm text-[#4880FF] hover:text-[#3a6be0] font-medium transition-colors"
                      >
                        Clear all filters
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </motion.div>

      {/* Detail Drawer */}
      <AnimatePresence>
        {selectedHoarding && (
          <DetailDrawer
            hoarding={selectedHoarding}
            onClose={() => setSelectedHoarding(null)}
            onCompare={handleAddToCompare}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HoardingPageClient(props: HoardingPageClientProps) {
  const safeProps = {
    movieId: String(props.movieId || ''),
    movieName: String(props.movieName || 'Project'),
    userName: props.userName ? String(props.userName) : undefined,
    userEmail: props.userEmail ? String(props.userEmail) : undefined,
  };

  return (
    <CartProvider>
      <LayoutProvider>
        <HoardingPageContent {...safeProps} />
      </LayoutProvider>
    </CartProvider>
  );
}