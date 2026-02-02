'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { NewsAgency, newsAgencyAPI } from '@/lib/api/newsAgency';
import { NewsCard } from '@/components/newspaper/NewsCard';
import { CompareBar } from '@/components/newspaper/CompareBar';
import { CompareDrawer } from '@/components/newspaper/CompareDrawer';
import { MagazineDetailsDrawer } from '@/components/magazines/MagazineDetailsDrawer';
import { CartDrawer } from '@/components/newspaper/CartDrawer';
import { useCompare } from '@/contexts/CompareContext';
import toast from 'react-hot-toast';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { cn } from '@/lib/utils';
import { AlertCircle, Grid3x3, List, X, ChevronDown } from 'lucide-react';
import { getAuthToken } from '@/lib/api/config';

interface NewspaperPageClientProps {
  movieId?: string;
  movieName?: string;
  userName?: string;
  userEmail?: string;
}

type ViewMode = 'grid' | 'list';

interface FilterOption {
  label: string;
  value: string;
}

function NewspaperPageContent({ movieId, movieName, userName, userEmail }: NewspaperPageClientProps) {
  const router = useRouter();
  const [newspapers, setNewspapers] = useState<NewsAgency[]>([]);
  const [filteredNewspapers, setFilteredNewspapers] = useState<NewsAgency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  // Filter states with multi-select
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState('Popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  // Dropdown states
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [formatDropdownOpen, setFormatDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  
  // Drawer states
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedNewspaper, setSelectedNewspaper] = useState<NewsAgency | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const { compareList } = useCompare();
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


  // Available filter options
  const locationOptions: FilterOption[] = [
    { label: 'Mumbai', value: 'Mumbai' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Bangalore', value: 'Bangalore' },
    { label: 'Pune', value: 'Pune' },
    { label: 'Pan India', value: 'Pan India' },
  ];

  const languageOptions: FilterOption[] = [
    { label: 'English', value: 'English' },
    { label: 'Hindi', value: 'Hindi' },
    { label: 'Multi-language', value: 'Multi-language' },
  ];

  const formatOptions: FilterOption[] = [
    { label: 'Full Page', value: 'Full Page' },
    { label: 'Half Page', value: 'Half Page' },
    { label: 'Quarter Page', value: 'Quarter Page' },
    { label: 'Jacket/Cover', value: 'Jacket/Cover' },
  ];

  const sortOptions = [
    'Popular',
    'Price: Low to High',
    'Price: High to Low',
    'Highest Reach',
    'Newest',
  ];

  // ✅ Check authentication on mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      toast.error('Please login to continue');
      router.push('/auth/login');
      return;
    }
  }, [router]);

  useEffect(() => {
    loadNewspapers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedLocations, selectedLanguages, selectedFormats, sortOption, newspapers]);

  const loadNewspapers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await newsAgencyAPI.getListing();
      
      if (!data || data.length === 0) {
        setError('No newspapers available at the moment. Please try again later.');
      } else {
        setNewspapers(data);
        setFilteredNewspapers(data);
        toast.success(`Loaded ${data.length} newspapers`);
      }
    } catch (error: any) {
      console.error('❌ Error loading newspapers:', error);
      
      if (error.message?.includes('Session expired') || error.message?.includes('Please login')) {
        toast.error('Session expired. Please login again.');
        setTimeout(() => {
          router.push('/auth/login');
        }, 1500);
      } else {
        setError(error.message || 'Failed to load newspapers. Please check your connection.');
        toast.error('Failed to load newspapers');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...newspapers];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (news) =>
          news.name.toLowerCase().includes(query) ||
          news.description?.toLowerCase().includes(query) ||
          news.location?.toLowerCase().includes(query) ||
          news.language?.toLowerCase().includes(query)
      );
    }

    // Location filter (multi-select)
    if (selectedLocations.length > 0) {
      filtered = filtered.filter((news) =>
        selectedLocations.some(loc => 
          news.location?.toLowerCase().includes(loc.toLowerCase())
        )
      );
    }

    // Language filter (multi-select)
    if (selectedLanguages.length > 0) {
      filtered = filtered.filter((news) => {
        if (news.languages && Array.isArray(news.languages)) {
          return selectedLanguages.some(lang =>
            news.languages!.some(l => {
              if (typeof l === 'string') {
                return l.toLowerCase().includes(lang.toLowerCase());
              }
              return false;
            })
          );
        }
        if (news.language && typeof news.language === 'string') {
          return selectedLanguages.some(lang =>
            news.language!.toLowerCase().includes(lang.toLowerCase())
          );
        }
        return false;
      });
    }

    // Format filter (multi-select)
    if (selectedFormats.length > 0) {
      filtered = filtered.filter((news) =>
        selectedFormats.some(format =>
          news.format?.toLowerCase().includes(format.toLowerCase())
        )
      );
    }

    // Sort
    switch (sortOption) {
      case 'Price: High to Low':
        filtered.sort((a, b) => {
          const priceA = Array.isArray(a.starting_price) ? a.starting_price[0] : a.starting_price || 0;
          const priceB = Array.isArray(b.starting_price) ? b.starting_price[0] : b.starting_price || 0;
          return priceB - priceA;
        });
        break;
      case 'Price: Low to High':
        filtered.sort((a, b) => {
          const priceA = Array.isArray(a.starting_price) ? a.starting_price[0] : a.starting_price || 0;
          const priceB = Array.isArray(b.starting_price) ? b.starting_price[0] : b.starting_price || 0;
          return priceA - priceB;
        });
        break;
      case 'Highest Reach':
        filtered.sort((a, b) => {
          const reachA = parseFloat(a.readership?.replace(/[^\d.]/g, '') || '0');
          const reachB = parseFloat(b.readership?.replace(/[^\d.]/g, '') || '0');
          return reachB - reachA;
        });
        break;
      case 'Newest':
        filtered.sort((a, b) => {
          const dateA = new Date(a.created_at || 0).getTime();
          const dateB = new Date(b.created_at || 0).getTime();
          return dateB - dateA;
        });
        break;
      default:
        break;
    }

    setFilteredNewspapers(filtered);
  };

  const handleViewDetails = (newspaper: NewsAgency) => {
    setSelectedNewspaper(newspaper);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const toggleLocation = (location: string) => {
    setSelectedLocations(prev =>
      prev.includes(location)
        ? prev.filter(l => l !== location)
        : [...prev, location]
    );
  };

  const toggleLanguage = (language: string) => {
    setSelectedLanguages(prev =>
      prev.includes(language)
        ? prev.filter(l => l !== language)
        : [...prev, language]
    );
  };

  const toggleFormat = (format: string) => {
    setSelectedFormats(prev =>
      prev.includes(format)
        ? prev.filter(f => f !== format)
        : [...prev, format]
    );
  };

  const removeFilter = (type: 'location' | 'language' | 'format', value: string) => {
    switch (type) {
      case 'location':
        setSelectedLocations(prev => prev.filter(l => l !== value));
        break;
      case 'language':
        setSelectedLanguages(prev => prev.filter(l => l !== value));
        break;
      case 'format':
        setSelectedFormats(prev => prev.filter(f => f !== value));
        break;
    }
  };

  const clearAllFilters = () => {
    setSelectedLocations([]);
    setSelectedLanguages([]);
    setSelectedFormats([]);
    setSearchQuery('');
    setSortOption('Popular');
  };

  const hasActiveFilters = selectedLocations.length > 0 || selectedLanguages.length > 0 || selectedFormats.length > 0;

  // Grid classes
  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-5';
    
    return cn(
      'grid gap-3 transition-all duration-300',
      sidebarExpanded
        ? 'grid-cols-1 md:grid-cols-2'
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
        {/* ✅ CHANGED: pt-[64px] to pt-[112px] to account for TopBar height */}
        <div className="pt-28">
          {/* Content Header */}
          <div className="bg-white dark:bg-card px-4 py-4 border-b border-border">
            <h1 className="text-lg font-semibold text-foreground mb-1">Magazines Advertising</h1>
            <p className="text-sm text-muted-foreground">
              Discover premium magazine advertising packages across major publications in India
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-muted border border-border rounded-full">
                <span className="text-sm font-semibold text-foreground">{filteredNewspapers.length}</span>
                <span className="text-xs text-muted-foreground">Premium Placements Available</span>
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
                  placeholder="Search magazines..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 pl-9 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Location Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLocationDropdownOpen(!locationDropdownOpen);
                    setLanguageDropdownOpen(false);
                    setFormatDropdownOpen(false);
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

              {/* Language Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLanguageDropdownOpen(!languageDropdownOpen);
                    setLocationDropdownOpen(false);
                    setFormatDropdownOpen(false);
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

              {/* Format Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setFormatDropdownOpen(!formatDropdownOpen);
                    setLocationDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Format
                  {selectedFormats.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedFormats.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {formatDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {formatOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedFormats.includes(option.value)}
                            onChange={() => toggleFormat(option.value)}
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
                    setLocationDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setFormatDropdownOpen(false);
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
                {selectedFormats.map((format) => (
                  <span
                    key={format}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {format}
                    <button
                      onClick={() => removeFilter('format', format)}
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
                <h3 className="text-lg font-medium text-foreground mb-2">Unable to Load Newspapers</h3>
                <p className="text-muted-foreground mb-4 max-w-md mx-auto">{error}</p>
                <button
                  onClick={loadNewspapers}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : filteredNewspapers.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-muted-foreground text-6xl mb-4">📰</div>
                <h3 className="text-lg font-medium text-foreground mb-2">No newspapers found</h3>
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
                  {filteredNewspapers.map((newspaper, index) => (
                    <motion.div
                      key={newspaper.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <NewsCard
                        newspaper={newspaper}
                        onViewDetails={handleViewDetails}
                        viewMode={viewMode}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>

      {compareList.length > 0 && (
        <CompareBar onCompare={() => setCompareOpen(true)} />
      )}

      <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} />
      <MagazineDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        magazine={selectedNewspaper}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Click outside to close dropdowns */}
      {(locationDropdownOpen || languageDropdownOpen || formatDropdownOpen || sortDropdownOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setLocationDropdownOpen(false);
            setLanguageDropdownOpen(false);
            setFormatDropdownOpen(false);
            setSortDropdownOpen(false);
          }}
        />
      )}
    </div>
  );
}

export default function NewspaperPageClient(props: NewspaperPageClientProps) {
  return (
    <LayoutProvider>
      <NewspaperPageContent {...props} />
    </LayoutProvider>
  );
}