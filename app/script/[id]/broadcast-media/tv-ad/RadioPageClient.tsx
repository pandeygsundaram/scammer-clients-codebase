'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RadioCard } from '@/components/radio/RadioCard';
import { CompareBar } from '@/components/radio/CompareBar';
import { CompareDrawer } from '@/components/radio/CompareDrawer';
import { DetailsDrawer } from '@/components/radio/DetailsDrawer';
import { CartDrawer } from '@/components/newspaper/CartDrawer';
import { useRadioCompare } from '@/contexts/RadioCompareContext';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { RadioCompareProvider } from '@/contexts/RadioCompareContext';
import { cn } from '@/lib/utils';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { fetchRadioStations, transformRadioStation, TransformedRadioStation } from '@/lib/api/radio';
import toast from 'react-hot-toast';

interface RadioPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

function RadioPageContent({ movieId, movieName, userName, userEmail }: RadioPageClientProps) {
  const [stations, setStations] = useState<TransformedRadioStation[]>([]);
  const [filteredStations, setFilteredStations] = useState<TransformedRadioStation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All City');
  const [languageFilter, setLanguageFilter] = useState('All Language');
  const [slotFilter, setSlotFilter] = useState('All Slot Type');
  const [sortOption, setSortOption] = useState('Popular');
  
  // Drawer states
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<TransformedRadioStation | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const { compareList } = useRadioCompare();

  // Debug props
  useEffect(() => {
    console.log('🔍 RadioPageContent Props:', {
      movieId: { value: movieId, type: typeof movieId },
      movieName: { value: movieName, type: typeof movieName },
      userName: { value: userName, type: typeof userName },
      userEmail: { value: userEmail, type: typeof userEmail },
    });
  }, [movieId, movieName, userName, userEmail]);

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

    // City filter
    if (cityFilter && cityFilter !== 'All City') {
      filtered = filtered.filter(station => station.city === cityFilter);
    }

    // Language filter
    if (languageFilter && languageFilter !== 'All Language') {
      filtered = filtered.filter(station => station.language === languageFilter);
    }

    // Slot filter
    if (slotFilter && slotFilter !== 'All Slot Type') {
      filtered = filtered.filter(station => station.slot === slotFilter);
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
  }, [stations, searchQuery, cityFilter, languageFilter, slotFilter, sortOption]);

  // Apply filters whenever dependencies change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const loadRadioStations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('📡 Loading radio stations from API...');
      
      const response = await fetchRadioStations({
        media_type: 'radio',
        page_size: 100,
      });

      if (response.status && response.data.results) {
        const transformedStations = response.data.results.map(transformRadioStation);
        
        console.log('✅ Loaded', transformedStations.length, 'radio stations');
        
        setStations(transformedStations);
        setFilteredStations(transformedStations);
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
    console.log('🔍 handleViewDetails called with station:', station);
    setSelectedStation(station);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const handleRetry = () => {
    loadRadioStations();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCityFilter('All City');
    setLanguageFilter('All Language');
    setSlotFilter('All Slot Type');
    setSortOption('Popular');
  };

  // ✅ CRITICAL: Ensure all string props are actually strings
  const safeMovieId = String(movieId || '');
  const safeMovieName = String(movieName || 'Project');
  const safeUserName = userName ? String(userName) : undefined;
  const safeUserEmail = userEmail ? String(userEmail) : undefined;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar movieId={safeMovieId} onDepartmentToggle={handleSidebarToggle} />
      
      <TopBar 
        sidebarExpanded={sidebarExpanded}
        userName={safeUserName}
        userEmail={safeUserEmail}
        movieName={safeMovieName}
        pageName="Radio Advertising"
        searchPlaceholder="Search radio stations..."
        onSearch={setSearchQuery}
        onLocationFilter={setCityFilter}
        onLanguageFilter={setLanguageFilter}
        onFormatFilter={setSlotFilter}
        onSortChange={setSortOption}
      />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220 
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[200px]">
          {/* Content Header */}
          <div className="bg-white dark:bg-card px-4 py-4 border-b border-border">
            <h1 className="text-lg font-semibold text-foreground mb-1">Radio Advertising</h1>
            <p className="text-sm text-muted-foreground">
              Discover premium radio advertising packages across major FM stations in India
            </p>
            {!error && (
              <div className="text-xs text-muted-foreground mt-2">
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Loading stations...
                  </span>
                ) : (
                  `${filteredStations.length} package${filteredStations.length !== 1 ? 's' : ''} available`
                )}
              </div>
            )}
          </div>

          {/* Error State */}
          {error && (
            <div className="p-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md mx-auto">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-red-900 mb-2">Failed to Load Stations</h3>
                <p className="text-red-700 mb-4 text-sm">{error}</p>
                <button
                  onClick={handleRetry}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm flex items-center gap-2 mx-auto"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* Cards Grid */}
          {!error && (
            <div className="p-4">
              {isLoading ? (
                <motion.div 
                  className={cn(
                    "grid gap-3 transition-all duration-300",
                    sidebarExpanded 
                      ? "grid-cols-1 md:grid-cols-2" 
                      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  )}
                  layout
                >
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
                        <div className="h-6 bg-muted rounded mb-2 w-3/4"></div>
                        <div className="h-4 bg-muted rounded mb-4 w-full"></div>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          <div className="h-8 bg-muted rounded"></div>
                          <div className="h-8 bg-muted rounded"></div>
                          <div className="h-8 bg-muted rounded"></div>
                          <div className="h-8 bg-muted rounded"></div>
                        </div>
                        <div className="h-10 bg-muted rounded"></div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : filteredStations.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-muted-foreground text-6xl mb-4">📻</div>
                  <h3 className="text-lg font-medium text-foreground mb-2">No radio stations found</h3>
                  <p className="text-muted-foreground mb-4">
                    {stations.length === 0 
                      ? 'No stations available at the moment'
                      : 'Try adjusting your search or filters'
                    }
                  </p>
                  {stations.length > 0 && (
                    <button
                      onClick={handleResetFilters}
                      className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                <motion.div 
                  className={cn(
                    "grid gap-3 transition-all duration-300",
                    sidebarExpanded 
                      ? "grid-cols-1 md:grid-cols-2" 
                      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  )}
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
              )}
            </div>
          )}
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
    </div>
  );
}

export default function RadioPageClient(props: RadioPageClientProps) {
  console.log('🔍 RadioPageClient received props:', props);
  
  // ✅ Ensure all props are strings with extra safety
  const safeProps = {
    movieId: String(props.movieId || ''),
    movieName: String(props.movieName || 'Project'),
    userName: props.userName ? String(props.userName) : undefined,
    userEmail: props.userEmail ? String(props.userEmail) : undefined,
  };

  console.log('🔍 RadioPageClient safe props:', safeProps);

  return (
    <RadioCompareProvider>
      <RadioPageContent {...safeProps} />
    </RadioCompareProvider>
  );
}