// app/radio-ad/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MOCK_RADIO_STATIONS, RadioStation, filterRadioStations } from '@/lib/data/mockRadioData';
import { RadioCard } from '@/components/radio/RadioCard';
import { CompareBar } from '@/components/radio/CompareBar';
import { CompareDrawer } from '@/components/radio/CompareDrawer';
import { DetailsDrawer } from '@/components/radio/DetailsDrawer';
import { CartDrawer } from '@/components/newspaper/CartDrawer';
import { useRadioCompare } from '@/contexts/RadioCompareContext';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { RadioCompareProvider } from '@/contexts/RadioCompareContext';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';


function RadioPageContent() {
  const [stations, setStations] = useState<RadioStation[]>(MOCK_RADIO_STATIONS);
  const [filteredStations, setFilteredStations] = useState<RadioStation[]>(MOCK_RADIO_STATIONS);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All City');
  const [languageFilter, setLanguageFilter] = useState('All Language');
  const [slotFilter, setSlotFilter] = useState('All Slot Type');
  const [sortOption, setSortOption] = useState('Popular');
  
  // Drawer states
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<RadioStation | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const { compareList } = useRadioCompare();

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, cityFilter, languageFilter, slotFilter, sortOption]);

  const applyFilters = () => {
    const filtered = filterRadioStations(stations, {
      search: searchQuery,
      city: cityFilter,
      language: languageFilter,
      slot: slotFilter,
      sortBy: sortOption,
    });

    setFilteredStations(filtered);
  };

  const handleViewDetails = (station: RadioStation) => {
    setSelectedStation(station);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar onDepartmentToggle={handleSidebarToggle} />
      
      <TopBar 
        sidebarExpanded={sidebarExpanded}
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
            <div className="text-xs text-muted-foreground mt-2">
              {filteredStations.length} package{filteredStations.length !== 1 ? 's' : ''} available
            </div>
          </div>

          {/* Cards Grid */}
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
                      <div className="h-6 bg-muted rounded mb-2"></div>
                      <div className="h-4 bg-muted rounded mb-4"></div>
                      <div className="h-10 bg-muted rounded"></div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : filteredStations.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-muted-foreground text-6xl mb-4">📻</div>
                <h3 className="text-lg font-medium text-foreground mb-2">No radio stations found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setCityFilter('All City');
                    setLanguageFilter('All Language');
                    setSlotFilter('All Slot Type');
                    setSortOption('Popular');
                  }}
                  className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Reset Filters
                </button>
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
        </div>
      </motion.div>

      {compareList.length > 0 && (
        <CompareBar onCompare={() => setCompareOpen(true)} />
      )}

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

export default function RadioPage() {
  return (
    <LayoutProvider>
      <RadioCompareProvider>
        <RadioPageContent />
      </RadioCompareProvider>
    </LayoutProvider>
  );
}