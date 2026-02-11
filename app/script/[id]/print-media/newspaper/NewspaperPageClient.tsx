'use client';
import { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
import { AlertCircle, X, ChevronDown, LayoutGrid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { getAuthToken, API_BASE_URL } from '@/lib/api/config';
import { Poppins } from 'next/font/google';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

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

interface PaginationLinks {
  next: string | null;
  previous: string | null;
}

interface PaginationPage {
  next: number | null;
  previous: number | null;
}

interface NewspaperAPIResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    count: number;
    total_count: number;
    links: PaginationLinks;
    page: PaginationPage;
    results: NewsAgency[];
  };
}

// ✅ Items per page constant — used in both API call and pagination UI
const ITEMS_PER_PAGE = 10;

function NewspaperPageContent({ movieId, movieName, userName, userEmail }: NewspaperPageClientProps) {
  const router = useRouter();
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [newspapers, setNewspapers] = useState<NewsAgency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [actualUserName, setActualUserName] = useState(userName || 'User');
  const [actualUserEmail, setActualUserEmail] = useState(userEmail || 'user@example.com');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [previousPage, setPreviousPage] = useState<number | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState('Popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [formatDropdownOpen, setFormatDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedNewspaper, setSelectedNewspaper] = useState<NewsAgency | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  
  const sidebarExpanded = submenuOpen;
  const { compareList } = useCompare();

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + newspapers.length, totalCount);

  const handleToggleSubmenu = () => {
    setSubmenuOpen(prev => !prev);
  };

  const handleCloseSubmenu = () => {
    setSubmenuOpen(false);
  };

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

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      toast.error('Please login to continue');
      router.push('/auth/login');
      return;
    }
    fetchUserProfile();
  }, [router]);

  const fetchUserProfile = async () => {
    try {
      const token = await getAuthToken();
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/api/users/profile/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        let userData = data;
        if (data.data) userData = data.data;
        if (data.user) userData = data.user;
        
        const name = userData.name 
          || userData.username 
          || userData.first_name 
          || userData.full_name
          || userData.display_name
          || (userData.first_name && userData.last_name ? `${userData.first_name} ${userData.last_name}` : null)
          || 'User';
        
        const email = userData.email 
          || userData.mobile_number 
          || userData.phone 
          || userData.phone_number
          || userData.contact
          || 'user@example.com';
        
        setActualUserName(name);
        setActualUserEmail(email);
      }
    } catch (error) {
      console.error('❌ Error fetching user profile:', error);
    }
  };

  useEffect(() => {
    loadNewspapers(currentPage);
  }, [currentPage, searchQuery]);

  // ✅ Load newspapers with explicit page_size parameter
  const loadNewspapers = async (page: number = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      // ✅ Pass page_size to enforce exactly 10 items per page
      const params = new URLSearchParams();
params.set('media_type', 'newsagency');
params.set('page', String(page));
params.set('page_size', String(ITEMS_PER_PAGE));

// add search only if user typed something
if (searchQuery.trim()) {
  params.set('search', searchQuery.trim()); // or params.set('q', searchQuery.trim()) if backend wants q
}

// IMPORTANT: call your Next.js proxy route (not Django direct)
const url = `${API_BASE_URL}/api/newspaper/newsagency-listing?${params.toString()}`;

      console.log('📡 Fetching newspapers - Page:', page, '| Page Size:', ITEMS_PER_PAGE);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to fetch newspapers`);

      const apiResponse: NewspaperAPIResponse = await response.json();

      console.log('✅ API Response:', {
        page: apiResponse.data.page,
        count: apiResponse.data.count,
        totalCount: apiResponse.data.total_count,
        resultsReceived: apiResponse.data.results?.length || 0,
      });

      if (!apiResponse.data.results || apiResponse.data.results.length === 0) {
        setError('No newspapers available at the moment. Please try again later.');
        setNewspapers([]);
        setTotalCount(0);
      } else {
        // ✅ Safety: only take first 10 even if API returns more
        const limitedResults = apiResponse.data.results.slice(0, ITEMS_PER_PAGE);
        
        setNewspapers(limitedResults);
        setTotalCount(apiResponse.data.total_count);
        setNextPage(apiResponse.data.page.next);
        setPreviousPage(apiResponse.data.page.previous);
        
        // toast.success(`Page ${page} loaded (${limitedResults.length} items)`);
      }
    } catch (error: any) {
      console.error('❌ Error loading newspapers:', error);
      if (error.message?.includes('Session expired') || error.message?.includes('Please login')) {
        toast.error('Session expired. Please login again.');
        setTimeout(() => { router.push('/auth/login'); }, 1500);
      } else {
        setError(error.message || 'Failed to load newspapers. Please check your connection.');
        toast.error('Failed to load newspapers');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const goToNextPage = () => {
    if (nextPage) { setCurrentPage(nextPage); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  const goToPreviousPage = () => {
    if (previousPage) { setCurrentPage(previousPage); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };

  const handleViewDetails = (newspaper: NewsAgency) => {
    setSelectedNewspaper(newspaper);
    setDetailsOpen(true);
  };

  const toggleLocation = (location: string) => {
    setSelectedLocations(prev => prev.includes(location) ? prev.filter(l => l !== location) : [...prev, location]);
  };
  const toggleLanguage = (language: string) => {
    setSelectedLanguages(prev => prev.includes(language) ? prev.filter(l => l !== language) : [...prev, language]);
  };
  const toggleFormat = (format: string) => {
    setSelectedFormats(prev => prev.includes(format) ? prev.filter(f => f !== format) : [...prev, format]);
  };

  const removeFilter = (type: 'location' | 'language' | 'format', value: string) => {
    switch (type) {
      case 'location': setSelectedLocations(prev => prev.filter(l => l !== value)); break;
      case 'language': setSelectedLanguages(prev => prev.filter(l => l !== value)); break;
      case 'format': setSelectedFormats(prev => prev.filter(f => f !== value)); break;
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

  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-4 max-w-5xl mx-auto';
    return cn(
      'grid gap-5 transition-all duration-300',
      sidebarExpanded
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    );
  };

  return (
    <div className={`${poppins.className} min-h-screen bg-background`}>
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />
      <TopBar 
        sidebarExpanded={sidebarExpanded}
        onCloseSubmenu={handleCloseSubmenu}
        onToggleSubmenu={handleToggleSubmenu}
        userName={actualUserName}
        userEmail={actualUserEmail}
        movieName={movieName}
        pageName="Newspaper Advertising"
        searchPlaceholder="Search newspapers..."
        showFilters={false}
      />

      <motion.div
        className="min-h-screen relative"
        style={{ zIndex: 1 }}
        animate={{ marginLeft: sidebarExpanded ? 480 : 220 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-35">
          {/* Content Header */}
          <div className="bg-white dark:bg-card px-6 py-4 border-b border-[rgba(0,0,0,0.1)] dark:border-border relative z-[1]">
            <div className="flex flex-col gap-1">
              <h1 className="text-[24px] font-bold tracking-tight text-[#030213] dark:text-white">
                Newspaper Advertising
              </h1>
              <p className="text-[14px] text-[#717182] dark:text-[#717182] max-w-3xl leading-normal font-normal">
                Discover premium newspaper advertising packages across major publications in India
              </p>
            </div>
            
            <div className="mt-4 flex items-center justify-between">
              <div className="h-7 px-4 rounded-full bg-background dark:bg-[#1A1A2E] border border-[rgba(0,0,0,0.1)] dark:border-border text-[#030213] dark:text-white text-[12px] font-medium flex items-center shadow-sm">
                <span className="text-[#030213] dark:text-white font-bold mr-1.5">{totalCount}</span>
                <span className="text-[#717182] dark:text-[#717182] font-normal">Premium Placements Available</span>
              </div>
              
              <div className="hidden lg:flex items-center p-1 bg-[#F3F3F5] dark:bg-[#1A1A2E] rounded-lg border border-[rgba(0,0,0,0.1)] dark:border-border">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'h-7 px-3 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-all',
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm'
                      : 'text-[#717182] hover:text-[#030213] dark:hover:text-white'
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Grid
                </button>
                <div className="w-px h-4 bg-[rgba(0,0,0,0.1)] dark:bg-border mx-0.5" />
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'h-7 px-3 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-all',
                    viewMode === 'list'
                      ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm'
                      : 'text-[#717182] hover:text-[#030213] dark:hover:text-white'
                  )}
                >
                  <List className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>

          {/* Filters Section */}
          <div className="bg-white dark:bg-card border-b border-[rgba(0,0,0,0.1)] dark:border-border px-6 py-3 relative z-[1]">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-50 max-w-75">
                <input
                  type="text"
                  placeholder="Search newspapers..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // reset to first page on new search
                  }}
                  className="w-full px-3 py-2 pl-9 text-[13px] bg-background dark:bg-[#1A1A2E] border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg placeholder:text-[#717182] focus:outline-none focus:ring-1 focus:ring-[#007FFF] dark:focus:ring-white focus:border-transparent font-normal"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717182]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-[#ECECF0] dark:hover:bg-[#1A1A2E] rounded transition-colors"
                  >
                    <X className="w-3 h-3 text-[#717182]" />
                  </button>
                )}
              </div>

              {/* Location Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLocationDropdownOpen(!locationDropdownOpen);
                    setLanguageDropdownOpen(false);
                    setFormatDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-[13px] border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg hover:border-[#030213] dark:hover:border-white transition-colors bg-background dark:bg-card font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Location
                  {selectedLocations.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-[#030213] dark:bg-white text-white dark:text-[#030213] rounded-full font-bold">
                      {selectedLocations.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {locationDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg shadow-lg z-[30] min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {locationOptions.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 px-3 py-2 hover:bg-[#F3F3F5] dark:hover:bg-[#1A1A2E] rounded cursor-pointer">
                          <input type="checkbox" checked={selectedLocations.includes(option.value)} onChange={() => toggleLocation(option.value)} className="w-4 h-4 rounded border-[rgba(0,0,0,0.1)] dark:border-border" />
                          <span className="text-[13px] font-normal">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Language Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLanguageDropdownOpen(!languageDropdownOpen);
                    setLocationDropdownOpen(false);
                    setFormatDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-[13px] border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg hover:border-[#030213] dark:hover:border-white transition-colors bg-background dark:bg-card font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  Language
                  {selectedLanguages.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-[#030213] dark:bg-white text-white dark:text-[#030213] rounded-full font-bold">
                      {selectedLanguages.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {languageDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg shadow-lg z-[30] min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {languageOptions.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 px-3 py-2 hover:bg-[#F3F3F5] dark:hover:bg-[#1A1A2E] rounded cursor-pointer">
                          <input type="checkbox" checked={selectedLanguages.includes(option.value)} onChange={() => toggleLanguage(option.value)} className="w-4 h-4 rounded border-[rgba(0,0,0,0.1)] dark:border-border" />
                          <span className="text-[13px] font-normal">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Format Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setFormatDropdownOpen(!formatDropdownOpen);
                    setLocationDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-[13px] border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg hover:border-[#030213] dark:hover:border-white transition-colors bg-background dark:bg-card font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Format
                  {selectedFormats.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-[#030213] dark:bg-white text-white dark:text-[#030213] rounded-full font-bold">
                      {selectedFormats.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {formatDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg shadow-lg z-[30] min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {formatOptions.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 px-3 py-2 hover:bg-[#F3F3F5] dark:hover:bg-[#1A1A2E] rounded cursor-pointer">
                          <input type="checkbox" checked={selectedFormats.includes(option.value)} onChange={() => toggleFormat(option.value)} className="w-4 h-4 rounded border-[rgba(0,0,0,0.1)] dark:border-border" />
                          <span className="text-[13px] font-normal">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sort Dropdown */}
              <div className="relative ml-auto">
                <button
                  onClick={() => {
                    setSortDropdownOpen(!sortDropdownOpen);
                    setLocationDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setFormatDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-[13px] border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg hover:border-[#030213] dark:hover:border-white transition-colors bg-background dark:bg-card min-w-[140px] justify-between font-medium"
                >
                  <span className="text-[15px]">Sort by</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {sortDropdownOpen && (
                  <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-[rgba(0,0,0,0.1)] dark:border-border rounded-lg shadow-lg z-[30] min-w-[180px]">
                    <div className="p-2 space-y-1">
                      {sortOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => { setSortOption(option); setSortDropdownOpen(false); }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-[13px] rounded hover:bg-[#F3F3F5] dark:hover:bg-[#1A1A2E] transition-colors',
                            sortOption === option && 'bg-[#F3F3F5] dark:bg-[#1A1A2E] font-medium'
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

            {hasActiveFilters && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {selectedLocations.map((location) => (
                  <span key={location} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/10 dark:bg-white/10 text-[#030213] dark:text-white rounded-full font-medium">
                    {location}
                    <button onClick={() => removeFilter('location', location)} className="hover:bg-[#030213]/20 dark:hover:bg-white/20 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {selectedLanguages.map((language) => (
                  <span key={language} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/10 dark:bg-white/10 text-[#030213] dark:text-white rounded-full font-medium">
                    {language}
                    <button onClick={() => removeFilter('language', language)} className="hover:bg-[#030213]/20 dark:hover:bg-white/20 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {selectedFormats.map((format) => (
                  <span key={format} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/10 dark:bg-white/10 text-[#030213] dark:text-white rounded-full font-medium">
                    {format}
                    <button onClick={() => removeFilter('format', format)} className="hover:bg-[#030213]/20 dark:hover:bg-white/20 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                <button onClick={clearAllFilters} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#d4183d] hover:bg-[#d4183d]/10 rounded-full transition-colors font-medium">
                  <X className="w-3 h-3" />
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Cards Grid */}
          <div className="bg-[#F5F6FA] dark:bg-[#030213] relative z-0">
            {isLoading ? (
              <div className="p-6">
                <motion.div className={getGridClasses()} layout>
                  {/* ✅ Show exactly 10 skeleton cards to match expected page size */}
                  {Array.from({ length: ITEMS_PER_PAGE }, (_, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} layout>
                      <div className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-[rgba(0,0,0,0.1)] dark:border-border">
                        <div className="h-44 bg-[#ECECF0] dark:bg-[#1A1A2E] rounded mb-4" />
                        <div className="h-6 bg-[#ECECF0] dark:bg-[#1A1A2E] rounded mb-2" />
                        <div className="h-4 bg-[#ECECF0] dark:bg-[#1A1A2E] rounded mb-4" />
                        <div className="h-10 bg-[#ECECF0] dark:bg-[#1A1A2E] rounded" />
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            ) : error ? (
              <div className="p-6">
                <div className="text-center py-20">
                  <div className="flex justify-center mb-4"><AlertCircle className="w-16 h-16 text-[#d4183d]" /></div>
                  <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">Unable to Load Newspapers</h3>
                  <p className="text-[#717182] mb-4 max-w-md mx-auto font-normal">{error}</p>
                  <button onClick={() => loadNewspapers(currentPage)} className="px-6 py-2 bg-[#030213] dark:bg-white text-white dark:text-[#030213] rounded-lg hover:bg-[#1a1a2e] dark:hover:bg-[#F3F3F5] transition-colors font-medium">Try Again</button>
                </div>
              </div>
            ) : newspapers.length === 0 ? (
              <div className="p-6">
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">📰</div>
                  <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">No newspapers found</h3>
                  <p className="text-[#717182] font-normal">Try adjusting your search or filters</p>
                  <button onClick={clearAllFilters} className="mt-4 px-6 py-2 bg-[#030213] dark:bg-white text-white dark:text-[#030213] rounded-lg hover:bg-[#1a1a2e] dark:hover:bg-[#F3F3F5] transition-colors font-medium">Clear Filters</button>
                </div>
              </div>
            ) : (
              <>
                <div className="p-6 min-h-[calc(100vh-400px)]">
                  <AnimatePresence mode="wait">
                    <motion.div 
                      key={`${viewMode}-${currentPage}`}
                      className={getGridClasses()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      layout
                    >
                      {newspapers.map((newspaper, index) => (
                        <motion.div key={newspaper.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} layout>
                          <NewsCard newspaper={newspaper} onViewDetails={handleViewDetails} viewMode={viewMode} />
                        </motion.div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Pagination — only show when there are more items than one page */}
                {totalCount > ITEMS_PER_PAGE && (
                  <Card className="mx-6 mb-6">
                    <CardContent className="py-4">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Left: Showing X to Y of Z */}
                        <div className="text-sm text-zinc-600">
                          Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                          <span className="font-medium">{endIndex}</span> of{' '}
                          <span className="font-medium">{totalCount}</span> results
                          <span className="text-zinc-400 ml-1">({ITEMS_PER_PAGE} per page)</span>
                        </div>

                        {/* Center: Go to page */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground whitespace-nowrap">Go to</span>
                          <Input 
                            type="number" min={1} max={totalPages} placeholder="#"
                            className="h-8 w-16 px-2 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007FFF] focus-visible:ring-offset-0 border-zinc-300 focus:border-[#007FFF]"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const val = parseInt(e.currentTarget.value);
                                if (!isNaN(val) && val >= 1 && val <= totalPages) { goToPage(val); e.currentTarget.value = ''; }
                              }
                            }}
                          />
                        </div>

                        {/* Right: Page buttons */}
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={goToPreviousPage} disabled={!previousPage} className="h-9">
                            <ChevronLeft className="w-4 h-4 mr-1" />Previous
                          </Button>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                              let pageNum;
                              if (totalPages <= 5) { pageNum = i + 1; }
                              else if (currentPage <= 3) { pageNum = i + 1; }
                              else if (currentPage >= totalPages - 2) { pageNum = totalPages - 4 + i; }
                              else { pageNum = currentPage - 2 + i; }
                              return (
                                <Button key={pageNum} variant={currentPage === pageNum ? 'default' : 'outline'} size="sm" onClick={() => goToPage(pageNum)}
                                  className={`h-9 w-9 p-0 ${currentPage === pageNum ? 'bg-[#007FFF] hover:bg-[#0066CC]' : ''}`}>
                                  {pageNum}
                                </Button>
                              );
                            })}
                          </div>
                          <Button variant="outline" size="sm" onClick={goToNextPage} disabled={!nextPage} className="h-9">
                            Next<ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>

      {compareList.length > 0 && (
        <CompareBar onCompare={() => setCompareOpen(true)} />
      )}

      <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} />
      <DetailsDrawer open={detailsOpen} onClose={() => setDetailsOpen(false)} newspaper={selectedNewspaper} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {(locationDropdownOpen || languageDropdownOpen || formatDropdownOpen || sortDropdownOpen) && (
        <div
          className="fixed inset-0 z-[25]"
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