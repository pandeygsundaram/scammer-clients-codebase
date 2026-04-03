'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RadioCard } from '@/features/radio/components/RadioCard';
import { CompareBar } from '@/features/radio/components/CompareBar';
import { CompareDrawer } from '@/features/radio/components/CompareDrawer';
import { DetailsDrawer } from '@/features/radio/components/DetailsDrawer';
import { CartDrawer } from '@/features/newspaper/components/CartDrawer';
import { useRadioStore } from '@/features/radio/store/useRadioStore';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { RadioCompareProvider } from '@/features/radio/store/useRadioStore';
import { cn } from '@/lib/utils';
import { AlertCircle, RefreshCw, Grid3x3, List, X, ChevronDown } from 'lucide-react';
import { fetchRadioStations, transformRadioStation, TransformedRadioStation } from '@/features/radio/api/radio';
import toast from 'react-hot-toast';

interface RadioPageClientProps {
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

function RadioPageContent({ movieId, movieName, userName, userEmail }: RadioPageClientProps) {
  const [stations, setStations] = useState<TransformedRadioStation[]>([]);
  const [filteredStations, setFilteredStations] = useState<TransformedRadioStation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states with multi-select
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState('Popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  // Dropdown states
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [slotDropdownOpen, setSlotDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  
  // Drawer states
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<TransformedRadioStation | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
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
  const { compareList } = useRadioStore();

  // Available filter options
  const cityOptions: FilterOption[] = [
    { label: 'Mumbai', value: 'Mumbai' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Bangalore', value: 'Bangalore' },
    { label: 'Pune', value: 'Pune' },
    { label: 'Chennai', value: 'Chennai' },
  ];

  const languageOptions: FilterOption[] = [
    { label: 'English', value: 'English' },
    { label: 'Hindi', value: 'Hindi' },
    { label: 'Tamil', value: 'Tamil' },
    { label: 'Telugu', value: 'Telugu' },
  ];

  const slotOptions: FilterOption[] = [
    { label: 'Morning', value: 'Morning' },
    { label: 'Afternoon', value: 'Afternoon' },
    { label: 'Evening', value: 'Evening' },
    { label: 'Night', value: 'Night' },
  ];

  const sortOptions = [
    'Popular',
    'Price: Low to High',
    'Price: High to Low',
    'Reach: High to Low',
    'Newest',
  ];

  // Fetch stations from API on mount
  useEffect(() => {
    loadRadioStations();
  }, []);

  // Apply filters - memoized to prevent infinite loops
  const applyFilters = useCallback(() => {
    let filtered = [...stations];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(station =>
        station.name.toLowerCase().includes(query) ||
        station.city.toLowerCase().includes(query) ||
        station.description.toLowerCase().includes(query)
      );
    }

    // City filter (multi-select)
    if (selectedCities.length > 0) {
      filtered = filtered.filter(station =>
        selectedCities.some(city => station.city.toLowerCase().includes(city.toLowerCase()))
      );
    }

    // Language filter (multi-select)
    if (selectedLanguages.length > 0) {
      filtered = filtered.filter(station =>
        selectedLanguages.some(lang => station.language.toLowerCase().includes(lang.toLowerCase()))
      );
    }

    // Slot filter (multi-select)
    if (selectedSlots.length > 0) {
      filtered = filtered.filter(station =>
        selectedSlots.some(slot => station.slot.toLowerCase().includes(slot.toLowerCase()))
      );
    }

    // Sort
    switch (sortOption) {
      case 'Popular':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'Price: Low to High':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'Price: High to Low':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'Reach: High to Low':
        filtered.sort((a, b) => parseFloat(b.listeners) - parseFloat(a.listeners));
        break;
      default:
        break;
    }

    setFilteredStations(filtered);
  }, [stations, searchQuery, selectedCities, selectedLanguages, selectedSlots, sortOption]);

  // Apply filters whenever dependencies change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const loadRadioStations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetchRadioStations({
        media_type: 'radio',
        page_size: 100,
      });

      if (response.status && response.data.results) {
        const transformedStations = response.data.results.map(transformRadioStation);
        
        setStations(transformedStations);
        setFilteredStations(transformedStations);
        toast.success(`Loaded ${transformedStations.length} radio stations`);
      } else {
        throw new Error(response.message || 'Failed to load radio stations');
      }
      
    } catch (err) {
      const error = err as Error;
      console.error('❌ Error loading radio stations:', error);
      setError(error.message || 'Failed to load radio stations');
      toast.error('Failed to load radio stations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = (station: TransformedRadioStation) => {
    setSelectedStation(station);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const toggleCity = (city: string) => {
    setSelectedCities(prev =>
      prev.includes(city)
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const toggleLanguage = (language: string) => {
    setSelectedLanguages(prev =>
      prev.includes(language)
        ? prev.filter(l => l !== language)
        : [...prev, language]
    );
  };

  const toggleSlot = (slot: string) => {
    setSelectedSlots(prev =>
      prev.includes(slot)
        ? prev.filter(s => s !== slot)
        : [...prev, slot]
    );
  };

  const removeFilter = (type: 'city' | 'language' | 'slot', value: string) => {
    switch (type) {
      case 'city':
        setSelectedCities(prev => prev.filter(c => c !== value));
        break;
      case 'language':
        setSelectedLanguages(prev => prev.filter(l => l !== value));
        break;
      case 'slot':
        setSelectedSlots(prev => prev.filter(s => s !== value));
        break;
    }
  };

  const clearAllFilters = () => {
    setSelectedCities([]);
    setSelectedLanguages([]);
    setSelectedSlots([]);
    setSearchQuery('');
    setSortOption('Popular');
  };

  const hasActiveFilters = selectedCities.length > 0 || selectedLanguages.length > 0 || selectedSlots.length > 0;

  // Grid classes - same as newspaper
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
            <h1 className="text-lg font-semibold text-foreground mb-1">TV Advertising</h1>
            <p className="text-sm text-muted-foreground">
              Discover premium tv advertising packages across major TV channels in India
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-muted border border-border rounded-full">
                <span className="text-sm font-semibold text-foreground">{filteredStations.length}</span>
                <span className="text-xs text-muted-foreground">Premium Packages Available</span>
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
                  placeholder="Search TV advertising packages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 pl-9 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* City Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setCityDropdownOpen(!cityDropdownOpen);
                    setLanguageDropdownOpen(false);
                    setSlotDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  City
                  {selectedCities.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedCities.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {cityDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {cityOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedCities.includes(option.value)}
                            onChange={() => toggleCity(option.value)}
                            className="w-4 h-4 rounded border-border"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Language Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLanguageDropdownOpen(!languageDropdownOpen);
                    setCityDropdownOpen(false);
                    setSlotDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  Language
                  {selectedLanguages.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedLanguages.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {languageDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {languageOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedLanguages.includes(option.value)}
                            onChange={() => toggleLanguage(option.value)}
                            className="w-4 h-4 rounded border-border"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Slot Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setSlotDropdownOpen(!slotDropdownOpen);
                    setCityDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Time Slot
                  {selectedSlots.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedSlots.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {slotDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {slotOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedSlots.includes(option.value)}
                            onChange={() => toggleSlot(option.value)}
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
                    setCityDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setSlotDropdownOpen(false);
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
                {selectedCities.map((city) => (
                  <span
                    key={city}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {city}
                    <button
                      onClick={() => removeFilter('city', city)}
                      className="hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedLanguages.map((language) => (
                  <span
                    key={language}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {language}
                    <button
                      onClick={() => removeFilter('language', language)}
                      className="hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedSlots.map((slot) => (
                  <span
                    key={slot}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {slot}
                    <button
                      onClick={() => removeFilter('slot', slot)}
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
            {isLoading ? (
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
            ) : error ? (
              <div className="text-center py-20">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="w-16 h-16 text-red-500" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">Unable to Load Radio Stations</h3>
                <p className="text-muted-foreground mb-4 max-w-md mx-auto">{error}</p>
                <button
                  onClick={loadRadioStations}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 mx-auto"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
              </div>
            ) : filteredStations.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-muted-foreground text-6xl mb-4">📻</div>
                <h3 className="text-lg font-medium text-foreground mb-2">No radio stations found</h3>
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
                  {filteredStations.map((station, index) => (
                    <motion.div
                      key={station.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <RadioCard
                        station={station}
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

      {compareList.length > 0 && <CompareBar />}

      <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} />
      <DetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        station={selectedStation}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Click outside to close dropdowns */}
      {(cityDropdownOpen || languageDropdownOpen || slotDropdownOpen || sortDropdownOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setCityDropdownOpen(false);
            setLanguageDropdownOpen(false);
            setSlotDropdownOpen(false);
            setSortDropdownOpen(false);
          }}
        />
      )}
    </div>
  );
}

export default function RadioPageClient(props: RadioPageClientProps) {
  return (
    <RadioCompareProvider>
      <RadioPageContent {...props} />
    </RadioCompareProvider>
  );
}
