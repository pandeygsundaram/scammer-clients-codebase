// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/PaidAdsClient.tsx
// ─────────────────────────────────────────────

'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// FONT_DISABLED import { Poppins } from 'next/font/google';
import { ShoppingCart } from 'lucide-react';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { AdPackageCard } from '@/components/paid-ads/AdPackageCard';
import { DetailsSidebar } from '@/components/paid-ads/DetailsSidebar';
import { FilterBar } from '@/components/paid-ads/FilterBar';
import { CompareBar } from '@/components/paid-ads/CompareBar';
import { CompareModal } from '@/components/paid-ads/CompareModal';
import { CartDrawer } from '@/components/paid-ads/CartDrawer';
import { mockAdPackages } from '@/types/mockAds';
import { AdPackage, CartItem, FilterState } from '@/types/ads';

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

interface PaidAdsClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

type TabId = 'search' | 'social' | 'misc';

const TABS: Array<{ id: TabId; label: string; count: number }> = [
  { id: 'search', label: 'Search Ads',        count: mockAdPackages.filter(p => p.category === 'Search').length },
  { id: 'social', label: 'Social Media Ads',  count: mockAdPackages.filter(p => p.category === 'Social').length },
  { id: 'misc',   label: 'Miscellaneous Ads', count: mockAdPackages.filter(p => p.category === 'Misc').length },
];

const DEFAULT_FILTERS: FilterState = {
  platform: [], adType: [], pricingModel: [], duration: [], region: [],
  budgetRange: [1000, 1000000], sort: 'popularity', search: '',
};

const CATEGORY_MAP: Record<TabId, string> = { search: 'Search', social: 'Social', misc: 'Misc' };

// ── Outer shell: provides LayoutContext (mirrors NewspaperPageClient) ──
export default function PaidAdsClient(props: PaidAdsClientProps) {
  return (
    <LayoutProvider>
      <PaidAdsContent {...props} />
    </LayoutProvider>
  );
}

// ── Inner component: consumes LayoutContext via Sidebar ──
function PaidAdsContent({ movieId, movieName, userName, userEmail }: PaidAdsClientProps) {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const sidebarExpanded = submenuOpen;

  const [activeTab, setActiveTab]             = useState<TabId>('search');
  const [filters, setFilters]                 = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedPackage, setSelectedPackage] = useState<AdPackage | null>(null);
  const [cartItems, setCartItems]             = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen]           = useState(false);
  const [comparePackages, setComparePackages] = useState<AdPackage[]>([]);
  const [isCompareModal, setIsCompareModal]   = useState(false);

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    setFilters(DEFAULT_FILTERS);
  };

  const filteredPackages = useMemo(() => {
    const category = CATEGORY_MAP[activeTab];
    let pkgs = mockAdPackages.filter(p => p.category === category);

    if (filters.search) {
      const q = filters.search.toLowerCase();
      pkgs = pkgs.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.platform.toLowerCase().includes(q) ||
        p.adType.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    if (filters.platform.length)    pkgs = pkgs.filter(p => filters.platform.includes(p.platform));
    if (filters.pricingModel.length) pkgs = pkgs.filter(p => filters.pricingModel.includes(p.pricingModel));
    if (filters.duration.length)     pkgs = pkgs.filter(p => p.durationOptions.some(d => filters.duration.includes(d)));
    if (filters.region.length)       pkgs = pkgs.filter(p => p.regions.some(r => filters.region.includes(r)));

    if (filters.sort === 'cost-low')  pkgs = [...pkgs].sort((a, b) => a.baseRate - b.baseRate);
    if (filters.sort === 'cost-high') pkgs = [...pkgs].sort((a, b) => b.baseRate - a.baseRate);

    return pkgs;
  }, [activeTab, filters]);

  const handleAddToCart = (item: CartItem) => setCartItems(prev => [...prev, item]);

  const handleCompare = (pkg: AdPackage) => {
    setComparePackages(prev => {
      if (prev.some(p => p.id === pkg.id)) return prev.filter(p => p.id !== pkg.id);
      if (prev.length >= 4) return prev;
      return [...prev, pkg];
    });
  };

  return (
    <div className={`${poppins.className} min-h-screen bg-background`}>
      {/* Sidebar — same props shape as Newspaper page */}
      <Sidebar
        movieId={movieId}
        submenuOpen={submenuOpen}
        setSubmenuOpen={setSubmenuOpen}
      />

      {/* TopBar — same props shape as Newspaper page */}
      <TopBar
        sidebarExpanded={sidebarExpanded}
        onCloseSubmenu={() => setSubmenuOpen(false)}
        onToggleSubmenu={() => setSubmenuOpen(p => !p)}
        userName={userName ?? 'User'}
        userEmail={userEmail ?? ''}
        movieName={movieName}
        pageName="Paid Advertising"
        showFilters={false}
        // Cart button injected via rightActions slot if TopBar supports it,
        // otherwise it sits in the Tab Bar header below
      />

      {/* Animated content area — mirrors Newspaper marginLeft animation */}
      <motion.div
        className="min-h-screen relative"
        style={{ zIndex: 1 }}
        animate={{ marginLeft: sidebarExpanded ? 480 : 220 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-32">

          {/* ── Page Header ── */}
          <div className="bg-white dark:bg-card px-6 py-3">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[24px] font-bold tracking-tight text-black dark:text-white leading-tight">
                  Paid Advertising
                </h1>
                <p className="text-[14px] text-[#717182] leading-normal font-normal mt-1">
                  Discover premium ad packages across Search, Social Media, and more
                </p>
              </div>

              {/* Cart button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6B2FE0] text-white text-sm font-medium hover:bg-[#6B2FE0]/90 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Cart
                {cartItems.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#E63946] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ── Tab Bar ── */}
          <div className="bg-white dark:bg-card border-b border-[#E8E8EF] dark:border-border px-6">
            <div className="flex items-end gap-0">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`relative px-5 py-3.5 text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'text-[#030213] dark:text-white border-b-2 border-[#030213] dark:border-white'
                      : 'text-[#717182] hover:text-[#030213] dark:hover:text-white border-b-2 border-transparent'
                  }`}
                >
                  {tab.label}
                  <span className={`ml-2 px-1.5 py-0.5 text-[10px] rounded-full font-semibold ${
                    activeTab === tab.id
                      ? 'bg-[#030213] dark:bg-white text-white dark:text-[#030213]'
                      : 'bg-[#F5F6FA] dark:bg-[#1A1A2E] text-[#717182]'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Filter Bar ── */}
          <FilterBar filters={filters} onFilterChange={setFilters} activeCategory={activeTab} />

          {/* ── Package Grid ── */}
          <div className="bg-[#F5F6FA] dark:bg-[#030213] p-6 pb-28">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {filteredPackages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="text-5xl mb-4">📦</div>
                    <p className="text-[18px] font-medium text-[#030213] dark:text-white">No packages found</p>
                    <p className="text-[#717182] mt-1 text-sm">Try adjusting your filters</p>
                  </div>
                ) : (
                  <div className={`grid gap-5 grid-cols-1 sm:grid-cols-2 ${
                    sidebarExpanded
                      ? 'lg:grid-cols-2 xl:grid-cols-3'
                      : 'lg:grid-cols-3 xl:grid-cols-4'
                  }`}>
                    {filteredPackages.map((pkg, index) => (
                      <AdPackageCard
                        key={pkg.id}
                        package={pkg}
                        index={index}
                        onViewDetails={setSelectedPackage}
                        onCompare={handleCompare}
                        isComparing={comparePackages.some(p => p.id === pkg.id)}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </motion.div>

      {/* ── Details Sidebar ── */}
      <AnimatePresence>
        {selectedPackage && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
              onClick={() => setSelectedPackage(null)}
            />
            <DetailsSidebar
              package={selectedPackage}
              onClose={() => setSelectedPackage(null)}
              onAddToCart={(item) => {
                handleAddToCart(item);
                setSelectedPackage(null);
              }}
            />
          </>
        )}
      </AnimatePresence>

      {/* ── Cart Drawer ── */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveItem={i => setCartItems(prev => prev.filter((_, idx) => idx !== i))}
        onClearCart={() => setCartItems([])}
      />

      {/* ── Compare Bar ── */}
      <CompareBar
        packages={comparePackages}
        onRemove={pkg => setComparePackages(prev => prev.filter(p => p.id !== pkg.id))}
        onCompare={() => setIsCompareModal(true)}
        onClear={() => setComparePackages([])}
      />

      {/* ── Compare Modal ── */}
      <CompareModal
        isOpen={isCompareModal}
        onClose={() => setIsCompareModal(false)}
        packages={comparePackages}
        onAddToCart={pkg => handleAddToCart({
          package: pkg,
          duration: pkg.durationOptions[0],
          quantity: 1,
          totalPrice: pkg.baseRate * 100 * 1.18,
        })}
      />
    </div>
  );
}