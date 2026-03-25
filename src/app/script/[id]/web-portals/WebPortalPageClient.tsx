'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { ArticleCard } from '@/components/webportal/ArticleCard';
import { DisplayAdCard } from '@/components/webportal/DisplayAdCard';
import { ArticleDetailsDrawer } from '@/components/webportal/ArticleDetailsDrawer';
import { DisplayAdDetailsDrawer } from '@/components/webportal/DisplayAdDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { webPortalAPI, type WebPortal } from '@/lib/api/webportals';
import toast from 'react-hot-toast';
import {
  AlertCircle, LayoutGrid, List,
  Search, X, ChevronDown,
} from 'lucide-react';
import { Poppins } from 'next/font/google';

// ── Same category images as hoarding page ──
import categoryAll      from '@/public/hoarding/category-all.jpg';
import categoryHoarding from '@/public/hoarding/category-hoarding.jpg';
import categoryDigitalOoh from '@/public/hoarding/category-digital-ooh.jpg';

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

interface WebPortalPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

type ViewMode = 'grid' | 'list';
type AdCategory = 'all' | 'articles' | 'display';

const PORTAL_CATEGORIES: { id: AdCategory; label: string; image: any }[] = [
  { id: 'all',      label: 'All',         image: categoryAll        },
  { id: 'articles', label: 'Articles',    image: categoryHoarding   },
  { id: 'display',  label: 'Display Ads', image: categoryDigitalOoh },
];

function WebPortalPageContent({ movieId, movieName, userName, userEmail }: WebPortalPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [webPortals, setWebPortals] = useState<WebPortal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPortal, setSelectedPortal] = useState<WebPortal | null>(null);
  const [articleDetailsOpen, setArticleDetailsOpen] = useState(false);
  const [displayAdDetailsOpen, setDisplayAdDetailsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeCategory, setActiveCategory] = useState<AdCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => { loadWebPortals(); }, []);

  const loadWebPortals = async () => {
    setLoading(true);
    try {
      const portals = await webPortalAPI.getAll();
      setWebPortals(portals);
    } catch {
      toast.error('Failed to load web portals. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewArticleDetails = (portal: WebPortal) => {
    setSelectedPortal(portal);
    setArticleDetailsOpen(true);
  };

  const handleViewDisplayAdDetails = (portal: WebPortal) => {
    setSelectedPortal(portal);
    setDisplayAdDetailsOpen(true);
  };

  const clearAllFilters = () => {
    setSearchQuery(''); setSelectedCity(''); setSelectedPrice(''); setSelectedStatus('');
  };

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (selectedCity)   activeChips.push({ label: selectedCity,  onRemove: () => setSelectedCity('')   });
  if (selectedPrice)  activeChips.push({ label: selectedPrice, onRemove: () => setSelectedPrice('')  });
  if (selectedStatus) activeChips.push({ label: selectedStatus,onRemove: () => setSelectedStatus('') });

  const filteredPortals = webPortals.filter(p =>
    !searchQuery || p.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-5';
    return cn(
      'grid gap-5 transition-all duration-300',
      sidebarExpanded
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    );
  };

  return (
    <div className={`${poppins.className} min-h-screen bg-[#F9FAFB]`}>
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />

      <TopBar
        sidebarExpanded={sidebarExpanded}
        onCloseSubmenu={() => setSubmenuOpen(false)}
        onToggleSubmenu={() => setSubmenuOpen(p => !p)}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Web Portal Advertising"
        searchPlaceholder="Search web portals..."
        showFilters={false}
      />

      <motion.div
        className="min-h-screen"
        animate={{ marginLeft: sidebarExpanded ? 480 : 220 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-30">
          <main className="relative">

            {/* ━━━ Results Header — mirrors hoarding exactly ━━━ */}
            <div className="bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-6 py-4 shadow-sm">
              
              {/* Headline */}
              <div className="mb-3">
                <h2 className="text-xl font-bold text-zinc-900">Web Portal Advertising</h2>
                <p className="text-sm text-zinc-500 mt-1">
                  Advertise across India&apos;s leading web portals with customizable article and display ad packages.
                </p>
              </div>
                 <div className="flex items-center gap-4 overflow-x-auto pb-3 py-3 -mx-6 px-6 scrollbar-hide mb-3">
                {PORTAL_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className="flex flex-col items-center gap-2 min-w-[60px] group"
                  >
                    <div className={`w-14 h-14 rounded-full p-0.5 border-2 transition-all shadow-sm group-hover:shadow-md ${
                      activeCategory === cat.id
                        ? 'border-[#4880FF]'
                        : 'border-transparent group-hover:border-zinc-200'
                    }`}>
                      <div className="w-full h-full rounded-full overflow-hidden relative bg-zinc-100">
                        <Image
                          src={cat.image}
                          alt={cat.label}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        {activeCategory === cat.id && (
                          <div className="absolute inset-0 bg-[#4880FF]/10" />
                        )}
                      </div>
                    </div>
                    <span className={`text-xs font-medium whitespace-nowrap ${
                      activeCategory === cat.id ? 'text-[#4880FF]' : 'text-zinc-700'
                    }`}>
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>
               <div className="mt-4 flex items-center">
              <div className="h-8 px-4 rounded-full bg-white dark:bg-[#1A1A2E] border border-[#E8E8EF] dark:border-border flex items-center whitespace-nowrap shrink-0">
                <span className="text-[#030213] dark:text-white text-[12px] font-bold mr-1.5">{webPortals.length}</span>
                <span className="text-[#030213] font-medium text-[12px]">Web Portals Available</span>
              </div>
              <div className="flex-1 h-px bg-[#E8E8EF] dark:bg-border mx-4" />
        
              <div className="hidden lg:flex items-center p-1 bg-[#F5F6FA] dark:bg-[#1A1A2E] rounded-lg border border-[#E8E8EF] dark:border-border flex-shrink-0">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn('h-7 px-3 rounded-md text-[12px] font-medium flex items-center gap-1.5 transition-all',
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm'
                      : 'text-[#717182] hover:text-[#030213]')}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />Grid
                </button>
                <div className="w-px h-4 bg-[#E8E8EF] dark:bg-border mx-0.5" />
                <button
                  onClick={() => setViewMode('list')}
                  className={cn('h-7 px-3 rounded-md text-[12px] font-medium flex items-center gap-1.5 transition-all',
                    viewMode === 'list'
                      ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm'
                      : 'text-[#717182] hover:text-[#030213]')}
                >
                  <List className="w-3.5 h-3.5" />List
                </button>
              </div>
              
            </div>

        
            
  {/* ── Quick Filters Bar ── */}
<div className="flex items-center gap-3 overflow-x-auto -mx-6 px-4 pt-5 pb-6 scrollbar-hide">

  {/* Search */}
  <div className="relative flex-shrink-0 min-w-[200px]">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
    <input
      type="text"
      placeholder="Search portals..."
      value={searchQuery}
      onChange={e => setSearchQuery(e.target.value)}
      className="pl-8 pr-8 py-2 bg-zinc-50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] w-full"
    />
    {searchQuery && (
      <button
        onClick={() => setSearchQuery('')}
        className="absolute right-2.5 top-1/2 -translate-y-1/2"
      >
        <X className="w-3.5 h-3.5 text-zinc-400" />
      </button>
    )}
  </div>

  {/* City Filter */}
  <div className="relative flex-shrink-0">
    <select
      className="appearance-none pl-3 pr-8 py-2 bg-zinc-50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[120px]"
      value={selectedCity}
      onChange={e => setSelectedCity(e.target.value)}
    >
      <option value="">All Cities</option>
      <option value="Mumbai">Mumbai</option>
      <option value="Delhi">Delhi</option>
      <option value="Bangalore">Bangalore</option>
      <option value="Chennai">Chennai</option>
      <option value="Hyderabad">Hyderabad</option>
      <option value="Pan India">Pan India</option>
    </select>
    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
  </div>

  {/* Price Filter */}
  <div className="relative flex-shrink-0">
    <select
      className="appearance-none pl-3 pr-8 py-2 bg-zinc-50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[130px]"
      value={selectedPrice}
      onChange={e => setSelectedPrice(e.target.value)}
    >
      <option value="">Any Price</option>
      <option value="Under ₹50k">Under ₹50k</option>
      <option value="₹50k - ₹2L">₹50k - ₹2L</option>
      <option value="₹2L - ₹5L">₹2L - ₹5L</option>
      <option value="₹5L+">₹5L+</option>
    </select>
    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
  </div>

  {/* Status Filter */}
  <div className="relative flex-shrink-0">
    <select
      className="appearance-none pl-3 pr-8 py-2 bg-zinc-50 hover:bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:border-[#4880FF] hover:shadow-sm transition-all focus:outline-none focus:border-[#4880FF] cursor-pointer min-w-[120px]"
      value={selectedStatus}
      onChange={e => setSelectedStatus(e.target.value)}
    >
      <option value="">All Status</option>
      <option value="Active">Active</option>
      <option value="Inactive">Inactive</option>
    </select>
    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
  </div>

</div>

              {/* ── Active Filter Chips — identical to hoarding ── */}
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-3">
                  {activeChips.map(chip => (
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

            {/* ━━━ Cards ━━━ */}
            <div className="px-6 py-6">
              {loading ? (
                <div className={getGridClasses()}>
                  {[1,2,3,4,5,6,7,8].map(i => (
                    <div key={i} className="bg-white rounded-xl p-4 animate-pulse border border-zinc-100">
                      <div className="h-44 bg-zinc-100 rounded mb-4" />
                      <div className="h-6 bg-zinc-100 rounded mb-2" />
                      <div className="h-4 bg-zinc-100 rounded mb-4" />
                      <div className="h-10 bg-zinc-100 rounded" />
                    </div>
                  ))}
                </div>
              ) : filteredPortals.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-7 h-7 text-zinc-400" />
                  </div>
                  <p className="text-zinc-600 font-medium mb-1">No web portals found</p>
                  <p className="text-sm text-zinc-400 mb-4">Try adjusting your filters or search query.</p>
                  <button onClick={clearAllFilters} className="text-sm text-[#4880FF] hover:text-[#3a6be0] font-medium transition-colors">
                    Clear all filters
                  </button>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeCategory}-${viewMode}`}
                    className={getGridClasses()}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Articles — shown for 'all' and 'articles' */}
                    {(activeCategory === 'all' || activeCategory === 'articles') &&
                      filteredPortals.map((portal, index) => (
                        <motion.div key={`article-${portal.id}`}
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.04 }}>
                          <ArticleCard portal={portal} onViewDetails={handleViewArticleDetails} viewMode={viewMode} />
                        </motion.div>
                      ))
                    }

                    {/* Display Ads — shown for 'all' and 'display' */}
                    {(activeCategory === 'all' || activeCategory === 'display') &&
                      filteredPortals.map((portal, index) => (
                        <motion.div key={`display-${portal.id}`}
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: (activeCategory === 'all' ? filteredPortals.length + index : index) * 0.04 }}>
                          <DisplayAdCard portal={portal} onViewDetails={handleViewDisplayAdDetails} viewMode={viewMode} />
                        </motion.div>
                      ))
                    }
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

          </main>
        </div>
      </motion.div>

      <ArticleDetailsDrawer
        open={articleDetailsOpen}
        onClose={() => setArticleDetailsOpen(false)}
        portal={selectedPortal}
      />
      <DisplayAdDetailsDrawer
        open={displayAdDetailsOpen}
        onClose={() => setDisplayAdDetailsOpen(false)}
        portal={selectedPortal}
      />
    </div>
  );
}

export default function WebPortalPageClient(props: WebPortalPageClientProps) {
  return (
    <CartProvider>
      <LayoutProvider>
        <WebPortalPageContent {...props} />
      </LayoutProvider>
    </CartProvider>
  );
}