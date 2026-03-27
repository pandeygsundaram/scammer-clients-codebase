'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { ProductCard } from '@/components/posters/ProductCard';
import { ProductDetailDrawer } from '@/components/posters/ProductDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import {
  AlertCircle, Grid3x3, List, X, ChevronDown, Loader2, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { Product } from '@/types/product';
import toast from 'react-hot-toast';
import {
  printMasterProducerAPI,
  mapListingItemToProduct,
  mapDetailToProduct,
  type PMDetailRecord,
} from '@/lib/api/printMasterProducer';

interface PostersPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

type ViewMode = 'grid' | 'list';

interface FilterOption {
  label: string;
  value: string;
}

const categoryOptions: FilterOption[] = [
  { label: 'Posters',      value: 'POSTER'      },
  { label: 'Flex',         value: 'FLEX'        },
  { label: 'Standee',      value: 'STANDEE'     },
  { label: 'Merchandise',  value: 'MERCHANDISE' },
  { label: 'ID Card',      value: 'ID CARD'     },
];

const sortOptions = ['Popular', 'Price: Low to High', 'Price: High to Low', 'Newest'];

// Extend Product to carry raw detail for cart building
interface ProductWithDetail extends Product {
  _detail?: PMDetailRecord;
}

function PostersPageContent({ movieId, movieName, userName, userEmail }: PostersPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [submenuOpen,      setSubmenuOpen]     = useState(false);

  // ── Products ──────────────────────────────────────────────────────────────
  const [allProducts,      setAllProducts]      = useState<ProductWithDetail[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductWithDetail[]>([]);
  const [loading,          setLoading]          = useState(true);
  const [loadingDetail,    setLoadingDetail]     = useState(false);

  // ── Pagination ────────────────────────────────────────────────────────────
  const [currentPage,  setCurrentPage]  = useState(1);
  const [totalCount,   setTotalCount]   = useState(0);
  const [hasNextPage,  setHasNextPage]  = useState(false);

  // ── Drawer ────────────────────────────────────────────────────────────────
  const [selectedProduct, setSelectedProduct] = useState<ProductWithDetail | null>(null);
  const [isDrawerOpen,    setIsDrawerOpen]     = useState(false);

  // ── Filters ───────────────────────────────────────────────────────────────
  const [viewMode,            setViewMode]            = useState<ViewMode>('grid');
  const [searchQuery,         setSearchQuery]         = useState('');
  const [selectedCategories,  setSelectedCategories]  = useState<string[]>([]);
  const [sortOption,          setSortOption]          = useState('Popular');
  const [categoryDropdownOpen,setCategoryDropdownOpen]= useState(false);
  const [sortDropdownOpen,    setSortDropdownOpen]    = useState(false);

  // ── Load listing ──────────────────────────────────────────────────────────
  const loadProducts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data     = await printMasterProducerAPI.getListing(page);
      const products = data.results.map(mapListingItemToProduct) as ProductWithDetail[];
      setAllProducts(products);
      setFilteredProducts(products);
      setTotalCount(data.total_count);
      setHasNextPage(!!data.links.next);
      setCurrentPage(page);
    } catch (error: any) {
      console.error('Error loading products:', error);
      toast.error(error.message ?? 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadProducts(1); }, [loadProducts]);

  // ── Apply filters ─────────────────────────────────────────────────────────
  useEffect(() => {
    let filtered = [...allProducts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(p => selectedCategories.includes(p.category));
    }

    switch (sortOption) {
      case 'Price: Low to High':
        filtered.sort((a, b) => a.startingPrice - b.startingPrice); break;
      case 'Price: High to Low':
        filtered.sort((a, b) => b.startingPrice - a.startingPrice); break;
    }

    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategories, sortOption, allProducts]);

  // ── Open drawer — fetch full detail ───────────────────────────────────────
  const handleViewDetails = useCallback(async (product: ProductWithDetail) => {
    // Open immediately with listing data so drawer shows fast
    setSelectedProduct(product);
    setIsDrawerOpen(true);

    // Then fetch full detail and merge
    if (!product._detail) {
      setLoadingDetail(true);
      try {
        const detail     = await printMasterProducerAPI.getDetail(product.id);
        const enriched   = mapDetailToProduct(detail, product) as ProductWithDetail;
        enriched._detail = detail;
        setSelectedProduct(enriched);
        // Also update in allProducts so repeat opens are instant
        setAllProducts(prev => prev.map(p => p.id === enriched.id ? enriched : p));
      } catch (err: any) {
        console.error('Error fetching product detail:', err);
        toast.error('Could not load full product details');
      } finally {
        setLoadingDetail(false);
      }
    }
  }, []);

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  const toggleCategory = (cat: string) =>
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSearchQuery('');
    setSortOption('Popular');
  };

  const hasActiveFilters = selectedCategories.length > 0;

  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-5';
    return cn(
      'grid gap-3 transition-all duration-300',
      sidebarExpanded
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    );
  };

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />

      <TopBar
        sidebarExpanded={sidebarExpanded}
        onCloseSubmenu={() => setSubmenuOpen(false)}
        onToggleSubmenu={() => setSubmenuOpen(p => !p)}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Print Media"
        searchPlaceholder="Search print media..."
        showFilters={false}
      />

     <motion.div
  className="min-h-screen"
  animate={{ marginLeft: sidebarExpanded ? 240 : 0 }}
  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
>
        <div className="pt-[112px]">

          {/* Content Header */}
          <div className="bg-white dark:bg-card px-4 py-4 border-b border-border">
            <h1 className="text-lg font-semibold text-foreground mb-1">Posters & Flex Printing</h1>
            <p className="text-sm text-muted-foreground">
              High-quality printing services for posters, flex, standees, and promotional materials
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-muted border border-border rounded-full">
                <span className="text-sm font-semibold text-foreground">{totalCount}</span>
                <span className="text-xs text-muted-foreground">Products Available</span>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-border bg-white dark:bg-card p-1 shadow-sm">
                {(['grid', 'list'] as const).map(m => (
                  <button key={m} onClick={() => setViewMode(m)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all',
                      viewMode === m ? 'bg-muted text-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted/50'
                    )}>
                    {m === 'grid' ? <Grid3x3 className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-card border-b border-border px-4 py-3">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-[300px]">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 pl-9 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Category Filter */}
              <div className="relative">
                <button
                  onClick={() => { setCategoryDropdownOpen(p => !p); setSortDropdownOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Category
                  {selectedCategories.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedCategories.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {categoryDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {categoryOptions.map(option => (
                        <label key={option.value} className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(option.value)}
                            onChange={() => toggleCategory(option.value)}
                            className="w-4 h-4 rounded border-border"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sort */}
              <div className="relative ml-auto">
                <button
                  onClick={() => { setSortDropdownOpen(p => !p); setCategoryDropdownOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background min-w-[140px] justify-between"
                >
                  <span className="text-sm">{sortOption}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {sortDropdownOpen && (
                  <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[180px]">
                    <div className="p-2 space-y-1">
                      {sortOptions.map(option => (
                        <button key={option} onClick={() => { setSortOption(option); setSortDropdownOpen(false); }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-sm rounded hover:bg-muted transition-colors',
                            sortOption === option && 'bg-muted font-medium'
                          )}>
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active filter tags */}
            {hasActiveFilters && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {selectedCategories.map(cat => (
                  <span key={cat} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 rounded-full">
                    {categoryOptions.find(c => c.value === cat)?.label}
                    <button onClick={() => toggleCategory(cat)} className="hover:bg-blue-100 rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button onClick={clearAllFilters} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 rounded-full transition-colors">
                  <X className="w-3 h-3" /> Clear all
                </button>
              </div>
            )}
          </div>

          {/* Cards */}
          <div className="p-4">
            {loading ? (
              <div className={getGridClasses()}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-border">
                    <div className="h-44 bg-muted rounded mb-4" />
                    <div className="h-6 bg-muted rounded mb-2" />
                    <div className="h-4 bg-muted rounded mb-4" />
                    <div className="h-10 bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
                <button onClick={clearAllFilters} className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  Clear Filters
                </button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={viewMode}
                  className={getGridClasses()}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {filteredProducts.map((product, index) => (
                    <motion.div key={product.id}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}>
                      <ProductCard
                        product={product}
                        onViewDetails={() => void handleViewDetails(product)}
                        viewMode={viewMode}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-8">
                <button
                  onClick={() => void loadProducts(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(page => (
                    <button key={page} onClick={() => void loadProducts(page)}
                      className={cn(
                        'w-9 h-9 text-sm font-medium rounded-lg transition-colors',
                        page === currentPage
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-border hover:bg-muted text-foreground'
                      )}>
                      {page}
                    </button>
                  ))}
                  {totalPages > 7 && <span className="px-2 text-muted-foreground">…{totalPages}</span>}
                </div>
                <button
                  onClick={() => void loadProducts(currentPage + 1)}
                  disabled={!hasNextPage}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <ProductDetailDrawer
        product={selectedProduct}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        isLoadingDetail={loadingDetail}
      />

      {(categoryDropdownOpen || sortDropdownOpen) && (
        <div className="fixed inset-0 z-30" onClick={() => { setCategoryDropdownOpen(false); setSortDropdownOpen(false); }} />
      )}
    </div>
  );
}

export default function PostersPageClient(props: PostersPageClientProps) {
  return (
    <CartProvider>
      <LayoutProvider>
        <PostersPageContent {...props} />
      </LayoutProvider>
    </CartProvider>
  );
}