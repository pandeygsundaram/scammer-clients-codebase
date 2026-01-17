'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { NewsAgency, newsAgencyAPI } from '@/lib/api/newsAgency';
import { NewsCard } from '@/components/newspaper/NewsCard';
import { CompareBar } from '@/components/newspaper/CompareBar';
import { CompareDrawer } from '@/components/newspaper/CompareDrawer';
import { DetailsDrawer } from '@/components/newspaper/DetailsDrawer';
import { CartDrawer } from '@/components/newspaper/CartDrawer';
import { useCompare } from '@/contexts/CompareContext';
import toast from 'react-hot-toast';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';
import { getAuthToken } from '@/lib/api/config';

interface NewspaperPageClientProps {
  movieId?: string;
  movieName?: string;
  userName?: string;
  userEmail?: string;
}

function NewspaperPageContent({ movieId, movieName, userName, userEmail }: NewspaperPageClientProps) {
  const router = useRouter();
  const [newspapers, setNewspapers] = useState<NewsAgency[]>([]);
  const [filteredNewspapers, setFilteredNewspapers] = useState<NewsAgency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All Location');
  const [languageFilter, setLanguageFilter] = useState('All Language');
  const [formatFilter, setFormatFilter] = useState('All Format');
  const [sortOption, setSortOption] = useState('Popular');
  
  // Drawer states
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedNewspaper, setSelectedNewspaper] = useState<NewsAgency | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const { compareList } = useCompare();

  // ✅ Check authentication on mount
  useEffect(() => {
    const token = getAuthToken();
    console.log('🔐 Auth check - Token exists:', !!token);
    if (!token) {
      console.log('❌ No token found, redirecting to login');
      toast.error('Please login to continue');
      router.push('/auth/login');
      return;
    }
    // console.log('✅ Token found:', token.substring(0, 20) + '...');
  }, [router]);

  useEffect(() => {
    loadNewspapers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, locationFilter, languageFilter, formatFilter, sortOption, newspapers]);

  const loadNewspapers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('🔄 Starting to load newspapers...');
      
      const data = await newsAgencyAPI.getListing();
      console.log('✅ Newspapers loaded successfully:', data.length, 'items');
      
      if (!data || data.length === 0) {
        console.warn('⚠️ No newspapers returned from API');
        setError('No newspapers available at the moment. Please try again later.');
      } else {
        console.log('📰 Sample newspaper:', data[0]);
        
        setNewspapers(data);
        setFilteredNewspapers(data);
        toast.success(`Loaded ${data.length} newspapers`);
      }
    } catch (error: any) {
      console.error('❌ Error loading newspapers:', error);
      console.error('❌ Error stack:', error.stack);
      
      // Handle auth errors specially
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

    // Location filter
    if (locationFilter !== 'All Location') {
      filtered = filtered.filter((news) =>
        news.location?.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    // Language filter
    if (languageFilter !== 'All Language') {
      filtered = filtered.filter((news) => {
        if (Array.isArray(news.languages)) {
          return news.languages.some(lang => 
            lang.toLowerCase().includes(languageFilter.toLowerCase())
          );
        }
        return news.language?.toLowerCase().includes(languageFilter.toLowerCase());
      });
    }

    // Format filter
    if (formatFilter !== 'All Format') {
      filtered = filtered.filter((news) =>
        news.format?.toLowerCase().includes(formatFilter.toLowerCase())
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

  return (
    <div className="min-h-screen bg-background">
      <Sidebar movieId={movieId} onDepartmentToggle={handleSidebarToggle} />
      
      <TopBar 
        sidebarExpanded={sidebarExpanded}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Newspaper Advertising"
        searchPlaceholder="Search newspapers..."
        onSearch={setSearchQuery}
        onLocationFilter={setLocationFilter}
        onLanguageFilter={setLanguageFilter}
        onFormatFilter={setFormatFilter}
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
            <h1 className="text-lg font-semibold text-foreground mb-1">Newspaper Advertising</h1>
            <p className="text-sm text-muted-foreground">
              Discover premium newspaper advertising packages across major publications in India
            </p>
            <div className="text-xs text-muted-foreground mt-2">
              {filteredNewspapers.length} package{filteredNewspapers.length !== 1 ? 's' : ''} available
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
                  onClick={() => {
                    setSearchQuery('');
                    setLocationFilter('All Location');
                    setLanguageFilter('All Language');
                    setFormatFilter('All Format');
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
        newspaper={selectedNewspaper}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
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