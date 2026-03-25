'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { CategoryTabs } from './components/CategoryTabs';
import { FilterBar, FilterState } from './components/FilterBar';
import { ServiceCard } from './components/ServiceCard';
import { ServiceDrawer } from './components/ServiceDrawer';
import { Service, ServiceCategory } from './types/service';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import {
  getSEOProducerListing,
  getSEOProducerCategories,
  SEOProducerServiceListItem,
  SEOProducerCategory,
} from '@/lib/api/seoProducerAPI';
import { Loader2, Search } from 'lucide-react';

interface PublicPresencePageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

const initialFilters: FilterState = {
  serviceTypes: [],
  priceRange: [1000, 500000],
  deliveryTimes: [],
  sortBy: 'popularity',
};

// Map API category name → frontend ServiceCategory
function mapCategoryName(name: string): ServiceCategory {
  const n = name.toLowerCase();
  if (n.includes('reputation'))  return 'reputation';
  if (n.includes('seo') || n.includes('search')) return 'seo';
  if (n.includes('ticket') || n.includes('database') || n.includes('profile')) return 'profiles';
  return 'reputation';
}

// Map API listing item → frontend Service shape
function mapAPIServiceToService(item: SEOProducerServiceListItem): Service {
  const imageUrl = item.service_image?.[0]?.image || null;
  return {
    id:           item.id,
    category:     mapCategoryName(item.category.name),
    title:        item.base_package_name || item.platform?.name || 'Service',
    vendor:       item.media?.name       || 'Agency',
    rating:       4.8,
    reviewCount:  0,
    description:  item.description       || item.base_package_description || '',
    image:        imageUrl               ?? null,
    images:       (item.service_image?.map((i) => i.image).filter(Boolean)) || [],
    deliveryDays: item.delivery_time     || 7,
    hasSupport:   true,
    basePrice:    parseFloat(item.base_package_price) || 0,
    badge:        item.category?.name    || '',
    aboutService: item.description       || '',
    deliveryTime: item.base_package_delivery || `${item.delivery_time} Business Days`,
    features:     (item.features || []).map((f) => ({ text: f })),
    addOns:       [],   // Populated when drawer opens and loads detail
    // Store raw IDs for drawer to use
    _serviceId:   item.id,
    _categoryId:  item.category?.id,
    _platformId:  item.platform?.id,
    _categoryName: item.category?.name,
    _platformName: item.platform?.name,
    _mediaName:   item.media?.name,
    _isGST:       item.is_gst_included,
    _gst:         item.gst,
  } as Service & Record<string, any>;
}

function PublicPresencePageContent({
  movieId, movieName, userName, userEmail,
}: PublicPresencePageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [submenuOpen, setSubmenuOpen]         = useState(false);

  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('reputation');
  const [searchQuery, setSearchQuery]       = useState('');
  const [filters, setFilters]               = useState<FilterState>(initialFilters);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [drawerOpen, setDrawerOpen]           = useState(false);

  // API data
  const [allServices, setAllServices]   = useState<Service[]>([]);
  const [apiCategories, setApiCategories] = useState<SEOProducerCategory[]>([]);
  const [loading, setLoading]           = useState(true);

  const handleCloseSubmenu  = () => setSubmenuOpen(false);
  const handleToggleSubmenu = () => setSubmenuOpen((p) => !p);

  // ── Load categories (for filter mapping) ──────────────────────────────────
  useEffect(() => {
    getSEOProducerCategories()
      .then(setApiCategories)
      .catch((e) => console.error("Failed to load categories:", e));
  }, []);

  // ── Load services ──────────────────────────────────────────────────────────
  const loadServices = useCallback(async (search?: string) => {
    try {
      setLoading(true);
      const items = await getSEOProducerListing({ search: search || undefined });
      setAllServices(items.map(mapAPIServiceToService));
    } catch (err) {
      console.error("Failed to load SEO services:", err);
      setAllServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadServices(); }, [loadServices]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => loadServices(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery, loadServices]);

  // ── Client-side filtering / sorting ───────────────────────────────────────
  const filteredServices = useMemo(() => {
    let result = allServices.filter((s) => s.category === activeCategory);

    if (filters.priceRange) {
      result = result.filter(
        (s) => s.basePrice >= filters.priceRange[0] && s.basePrice <= filters.priceRange[1],
      );
    }

    if (filters.deliveryTimes.length > 0) {
      result = result.filter((s) =>
        filters.deliveryTimes.some((t) => {
          if (t === '3 Days')  return s.deliveryDays <= 3;
          if (t === '7 Days')  return s.deliveryDays <= 7;
          if (t === '14 Days') return s.deliveryDays <= 14;
          if (t === '30 Days') return s.deliveryDays <= 30;
          return false;
        }),
      );
    }

    switch (filters.sortBy) {
      case 'price-low-high': result.sort((a, b) => a.basePrice - b.basePrice);     break;
      case 'price-high-low': result.sort((a, b) => b.basePrice - a.basePrice);     break;
      case 'fastest':         result.sort((a, b) => a.deliveryDays - b.deliveryDays); break;
    }

    return result;
  }, [allServices, activeCategory, filters]);

  const handleViewDetails = (service: Service) => {
    setSelectedService(service);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedService(null), 300);
  };

  // Counts per category for display
  const categoryCounts = useMemo(() => {
    const counts: Record<ServiceCategory, number> = { reputation: 0, seo: 0, profiles: 0 };
    allServices.forEach((s) => { counts[s.category] = (counts[s.category] || 0) + 1; });
    return counts;
  }, [allServices]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />

      <TopBar
        sidebarExpanded={sidebarExpanded}
        onCloseSubmenu={handleCloseSubmenu}
        onToggleSubmenu={handleToggleSubmenu}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Public Presence & SEO"
        searchPlaceholder="Search services..."
        showFilters={false}
      />

      <motion.div className="min-h-screen"
        animate={{ marginLeft: sidebarExpanded ? 480 : 220 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
        <div className="pt-[120px]">
          <main className="px-6 py-8">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Public Presence & SEO Marketplace
              </h1>
              <p className="text-sm text-gray-600">
                Discover professional services to boost your film&apos;s online presence
              </p>
            </div>

            {/* Category Tabs */}
            <div className="mb-6 lg:mb-8">
              <CategoryTabs activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
            </div>

            {/* Filter Bar */}
            <div className="mb-6 lg:mb-8">
              <FilterBar
                serviceCount={loading ? 0 : filteredServices.length}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                filters={filters}
                onFiltersChange={setFilters}
              />
            </div>

            {/* Loading state */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-3 bg-gray-200 rounded" />
                      <div className="h-3 bg-gray-200 rounded w-5/6" />
                      <div className="flex justify-between items-end">
                        <div className="h-6 bg-gray-200 rounded w-1/3" />
                        <div className="h-8 bg-gray-200 rounded w-24" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Services Grid */}
            {!loading && filteredServices.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
                {filteredServices.map((service) => (
                  <ServiceCard key={service.id} service={service} onViewDetails={handleViewDetails} />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && filteredServices.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-900 font-semibold text-lg mb-1">No services found</p>
                <p className="text-gray-500 text-sm">
                  {searchQuery ? 'Try a different search term' : 'No services available in this category yet'}
                </p>
              </div>
            )}
          </main>
        </div>
      </motion.div>

      <ServiceDrawer service={selectedService} isOpen={drawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
}

export default function PublicPresencePageClient(props: PublicPresencePageClientProps) {
  return (
    <LayoutProvider>
      <CartProvider>
        <PublicPresencePageContent {...props} />
      </CartProvider>
    </LayoutProvider>
  );
}