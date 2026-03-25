'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { ProductCard } from '@/components/posters/ProductCard';
import { ProductDetailDrawer } from '@/components/posters/ProductDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { AlertCircle, Grid3x3, List, X, ChevronDown } from 'lucide-react';
import { sampleProducts } from '@/lib/products';
import { Product } from '@/types/product';
import toast from 'react-hot-toast';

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
  { label: 'Posters', value: 'POSTER' },
  { label: 'Flex', value: 'FLEX' },
  { label: 'Standee', value: 'STANDEE' },
  { label: 'Merchandise', value: 'MERCHANDISE' },
  { label: 'ID Card', value: 'ID CARD' },
];

const locationOptions: FilterOption[] = [
  { label: 'Mumbai', value: 'Mumbai' },
  { label: 'Delhi', value: 'Delhi' },
  { label: 'Bangalore', value: 'Bangalore' },
  { label: 'Pune', value: 'Pune' },
];

function PostersPageContent({ movieId, movieName, userName, userEmail }: PostersPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState('Popular');
  
  // Dropdown states
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);



const handleCloseSubmenu = () => {
  setSubmenuOpen(false);
};


const handleToggleSubmenu = () => {
  setSubmenuOpen(prev => {
    const next = !prev;
    setSubmenuOpen(next);
    return next; 
  })
};
  const sortOptions = [
    'Popular',
    'Price: Low to High',
    'Price: High to Low',
    'Newest',
  ];

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedCategories, selectedLocations, sortOption, allProducts]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setAllProducts(sampleProducts);
      setFilteredProducts(sampleProducts);
      toast.success(`Loaded ${sampleProducts.length} products`);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allProducts];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.location.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((product) =>
        selectedCategories.includes(product.category)
      );
    }

    // Location filter
    if (selectedLocations.length > 0) {
      filtered = filtered.filter((product) =>
        selectedLocations.some(loc => product.location.includes(loc))
      );
    }

    // Sort
    switch (sortOption) {
      case 'Price: Low to High':
        filtered.sort((a, b) => a.startingPrice - b.startingPrice);
        break;
      case 'Price: High to Low':
        filtered.sort((a, b) => b.startingPrice - a.startingPrice);
        break;
      case 'Newest':
        // Assuming products have a date field, otherwise skip
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const toggleLocation = (location: string) => {
    setSelectedLocations(prev =>
      prev.includes(location)
        ? prev.filter(l => l !== location)
        : [...prev, location]
    );
  };

  const removeFilter = (type: 'category' | 'location', value: string) => {
    switch (type) {
      case 'category':
        setSelectedCategories(prev => prev.filter(c => c !== value));
        break;
      case 'location':
        setSelectedLocations(prev => prev.filter(l => l !== value));
        break;
    }
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedLocations([]);
    setSearchQuery('');
    setSortOption('Popular');
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedLocations.length > 0;

  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-5';
    
    return cn(
      'grid gap-3 transition-all duration-300',
      sidebarExpanded
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar movieId={movieId} 
  submenuOpen={submenuOpen}
  setSubmenuOpen={setSubmenuOpen} />
      
       <TopBar 
       sidebarExpanded={sidebarExpanded}
  onCloseSubmenu={handleCloseSubmenu}   // ✅ new prop
  onToggleSubmenu={handleToggleSubmenu} // ✅ optional if you want toggle
  userName={userName}
  userEmail={userEmail}
  movieName={movieName}
  pageName="Newspaper Advertising"
  searchPlaceholder="Search newspapers..."
  showFilters={false}
      />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220 
        }}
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
                <span className="text-sm font-semibold text-foreground">{filteredProducts.length}</span>
                <span className="text-xs text-muted-foreground">Products Available</span>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 rounded-xl border border-border bg-white dark:bg-card p-1 shadow-sm">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all',
                    viewMode === 'grid'
                      ? 'bg-muted text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  <Grid3x3 className="w-3.5 h-3.5" />
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all',
                    viewMode === 'list'
                      ? 'bg-muted text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  <List className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>

          {/* Filters Section */}
          <div className="bg-white dark:bg-card border-b border-border px-4 py-3">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-[300px]">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 pl-9 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Category Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setCategoryDropdownOpen(!categoryDropdownOpen);
                    setLocationDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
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
                      {categoryOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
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

              {/* Location Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLocationDropdownOpen(!locationDropdownOpen);
                    setCategoryDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Location
                  {selectedLocations.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedLocations.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {locationDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {locationOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedLocations.includes(option.value)}
                            onChange={() => toggleLocation(option.value)}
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
                  onClick={() => {
                    setSortDropdownOpen(!sortDropdownOpen);
                    setCategoryDropdownOpen(false);
                    setLocationDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background min-w-[140px] justify-between"
                >
                  <span className="text-sm">Sort by</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {sortDropdownOpen && (
                  <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[180px]">
                    <div className="p-2 space-y-1">
                      {sortOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => {
                            setSortOption(option);
                            setSortDropdownOpen(false);
                          }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-sm rounded hover:bg-muted transition-colors',
                            sortOption === option && 'bg-muted font-medium'
                          )}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active Filters Tags */}
            {hasActiveFilters && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {selectedCategories.map((category) => (
                  <span
                    key={category}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {categoryOptions.find(c => c.value === category)?.label}
                    <button
                      onClick={() => removeFilter('category', category)}
                      className="hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedLocations.map((location) => (
                  <span
                    key={location}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {location}
                    <button
                      onClick={() => removeFilter('location', location)}
                      className="hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                >
                  <X className="w-3 h-3" />
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Cards Grid */}
          <div className="p-4">
            {loading ? (
              <motion.div className={getGridClasses()} layout>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    layout
                  >
                    <div className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-border">
                      <div className="h-44 bg-muted rounded mb-4"></div>
                      <div className="h-6 bg-muted rounded mb-2"></div>
                      <div className="h-4 bg-muted rounded mb-4"></div>
                      <div className="h-10 bg-muted rounded"></div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="w-16 h-16 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
                <button
                  onClick={clearAllFilters}
                  className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div 
                  key={viewMode}
                  className={getGridClasses()}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  {filteredProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <ProductCard
                        product={product}
                        onViewDetails={handleViewDetails}
                     
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>

      <ProductDetailDrawer
        product={selectedProduct}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />

      {/* Click outside to close dropdowns */}
      {(categoryDropdownOpen || locationDropdownOpen || sortDropdownOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setCategoryDropdownOpen(false);
            setLocationDropdownOpen(false);
            setSortDropdownOpen(false);
          }}
        />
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