'use client';
import { useEffect, useState, useRef, useCallback } from 'react';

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
import { AlertCircle, X, ChevronDown, LayoutGrid, List, ChevronLeft, ChevronRight, Search, MapPin, Languages, Columns3 } from 'lucide-react';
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

interface FilterOption { label: string; value: string; }
interface PaginationLinks { next: string | null; previous: string | null; }
interface PaginationPage { next: number | null; previous: number | null; }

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

  // Refs for dropdown containers to detect outside clicks
  const locationRef = useRef<HTMLDivElement>(null);
  const languageRef = useRef<HTMLDivElement>(null);
  const formatRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  
  const sidebarExpanded = submenuOpen;
  const { compareList } = useCompare();

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + newspapers.length, totalCount);

  const handleToggleSubmenu = () => { setSubmenuOpen(prev => !prev); };
  const handleCloseSubmenu = () => { setSubmenuOpen(false); };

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

  const sortOptions = ['Popular', 'Price: Low to High', 'Price: High to Low', 'Highest Reach', 'Newest'];

  // Close dropdowns on outside click using document listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      
      if (locationDropdownOpen && locationRef.current && !locationRef.current.contains(target)) {
        setLocationDropdownOpen(false);
      }
      if (languageDropdownOpen && languageRef.current && !languageRef.current.contains(target)) {
        setLanguageDropdownOpen(false);
      }
      if (formatDropdownOpen && formatRef.current && !formatRef.current.contains(target)) {
        setFormatDropdownOpen(false);
      }
      if (sortDropdownOpen && sortRef.current && !sortRef.current.contains(target)) {
        setSortDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [locationDropdownOpen, languageDropdownOpen, formatDropdownOpen, sortDropdownOpen]);

  /* ── Auth & Profile ── */
  useEffect(() => {
    const token = getAuthToken();
    if (!token) { toast.error('Please login to continue'); router.push('/auth/login'); return; }
    fetchUserProfile();
  }, [router]);

  const fetchUserProfile = async () => {
    try {
      const token = await getAuthToken();
      if (!token) return;
      const response = await fetch(`${API_BASE_URL}/api/users/profile/`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        const data = await response.json();
        let userData = data;
        if (data.data) userData = data.data;
        if (data.user) userData = data.user;
        const name = userData.name || userData.username || userData.first_name || userData.full_name || userData.display_name
          || (userData.first_name && userData.last_name ? `${userData.first_name} ${userData.last_name}` : null) || 'User';
        const email = userData.email || userData.mobile_number || userData.phone || userData.phone_number || userData.contact || 'user@example.com';
        setActualUserName(name);
        setActualUserEmail(email);
      }
    } catch (error) { console.error('Error fetching user profile:', error); }
  };

  /* ── Load Newspapers ── */
  useEffect(() => { loadNewspapers(currentPage); }, [currentPage, searchQuery]);

  const loadNewspapers = async (page: number = 1) => {
    try {
      setIsLoading(true); setError(null);
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');
      const params = new URLSearchParams();
      params.set('media_type', 'newsagency');
      params.set('page', String(page));
      params.set('page_size', String(ITEMS_PER_PAGE));
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      const url = `${API_BASE_URL}/api/newspaper/newsagency-listing?${params.toString()}`;
      const response = await fetch(url, { method: 'GET', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to fetch newspapers`);
      const apiResponse: NewspaperAPIResponse = await response.json();
      if (!apiResponse.data.results || apiResponse.data.results.length === 0) {
        setError('No newspapers available at the moment.'); setNewspapers([]); setTotalCount(0);
      } else {
        const limitedResults = apiResponse.data.results.slice(0, ITEMS_PER_PAGE);
        setNewspapers(limitedResults); setTotalCount(apiResponse.data.total_count);
        setNextPage(apiResponse.data.page.next); setPreviousPage(apiResponse.data.page.previous);
      }
    } catch (error: any) {
      if (error.message?.includes('Session expired') || error.message?.includes('Please login')) {
        toast.error('Session expired.'); setTimeout(() => { router.push('/auth/login'); }, 1500);
      } else { setError(error.message || 'Failed to load newspapers.'); toast.error('Failed to load newspapers'); }
    } finally { setIsLoading(false); }
  };

  /* ── Pagination ── */
  const goToNextPage = () => { if (nextPage) { setCurrentPage(nextPage); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
  const goToPreviousPage = () => { if (previousPage) { setCurrentPage(previousPage); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
  const goToPage = (page: number) => { if (page >= 1 && page <= totalPages) { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }); } };

  /* ── Handlers ── */
  const handleViewDetails = (newspaper: NewsAgency) => { setSelectedNewspaper(newspaper); setDetailsOpen(true); };

  const toggleLocation = useCallback((v: string) => {
    setSelectedLocations(p => p.includes(v) ? p.filter(l => l !== v) : [...p, v]);
  }, []);

  const toggleLanguage = useCallback((v: string) => {
    setSelectedLanguages(p => p.includes(v) ? p.filter(l => l !== v) : [...p, v]);
  }, []);

  const toggleFormat = useCallback((v: string) => {
    setSelectedFormats(p => p.includes(v) ? p.filter(f => f !== v) : [...p, v]);
  }, []);

  const removeFilter = (type: 'location' | 'language' | 'format', value: string) => {
    if (type === 'location') setSelectedLocations(p => p.filter(l => l !== value));
    if (type === 'language') setSelectedLanguages(p => p.filter(l => l !== value));
    if (type === 'format') setSelectedFormats(p => p.filter(f => f !== value));
  };

  const clearAllFilters = () => { setSelectedLocations([]); setSelectedLanguages([]); setSelectedFormats([]); setSearchQuery(''); setSortOption('Popular'); };
  const hasActiveFilters = selectedLocations.length > 0 || selectedLanguages.length > 0 || selectedFormats.length > 0;

  /* ── Client-side filtering ── */
  const filteredNewspapers = newspapers.filter((newspaper) => {
    if (selectedLocations.length > 0) {
      const loc = [newspaper.location, newspaper.city].filter(Boolean).join(' ').toLowerCase();
      const matchesLocation = selectedLocations.some(selected => {
        const sel = selected.toLowerCase();
        if (sel === 'pan india') return loc.includes('pan india') || loc.includes('national') || loc.includes('all india');
        return loc.includes(sel);
      });
      if (!matchesLocation) return false;
    }

    if (selectedLanguages.length > 0) {
      const lang = (newspaper.language || '').toLowerCase();
      const matchesLanguage = selectedLanguages.some(selected => {
        const sel = selected.toLowerCase();
        if (sel === 'multi-language') return lang.includes(',') || lang.includes('multi') || lang.includes('bilingual');
        return lang.includes(sel);
      });
      if (!matchesLanguage) return false;
    }

    if (selectedFormats.length > 0) {
      let allFormatNames: string[] = [];
      
      if (typeof newspaper.ad_formats === 'string') {
        allFormatNames = [newspaper.ad_formats.toLowerCase()];
      } else if (newspaper.ad_formats && typeof newspaper.ad_formats === 'object') {
        Object.entries(newspaper.ad_formats).forEach(([category, formats]) => {
          allFormatNames.push(category.toLowerCase());
          if (Array.isArray(formats)) {
            formats.forEach(fmt => {
              if (fmt.name) allFormatNames.push(fmt.name.toLowerCase());
              if (fmt.category) allFormatNames.push(fmt.category.toLowerCase());
            });
          }
        });
      }

      if (newspaper.format) allFormatNames.push(newspaper.format.toLowerCase());
      if (newspaper.name) allFormatNames.push(newspaper.name.toLowerCase());

      const combinedFormats = allFormatNames.join(' ');
      const matchesFormat = selectedFormats.some(selected => {
        const sel = selected.toLowerCase();
        return combinedFormats.includes(sel) || combinedFormats.includes(sel.replace('/', ' '));
      });
      if (!matchesFormat) return false;
    }

    return true;
  });

  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-4 max-w-5xl mx-auto';
    return cn('grid gap-5 transition-all duration-300', sidebarExpanded ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4');
  };

  /* ═══════════════════════ RENDER ═══════════════════════ */

  return (
    <div className={`${poppins.className} min-h-screen bg-background`}>
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />
      <TopBar 
        sidebarExpanded={sidebarExpanded} onCloseSubmenu={handleCloseSubmenu} onToggleSubmenu={handleToggleSubmenu}
        userName={actualUserName} userEmail={actualUserEmail} movieName={movieName}
        pageName="Newspaper Advertising" searchPlaceholder="Search newspapers..." showFilters={false}
      />

      <motion.div className="min-h-screen relative" style={{ zIndex: 1 }}
        animate={{ marginLeft: sidebarExpanded ? 480 : 220 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
        <div className="pt-30">

          {/* ━━━ HEADER ━━━ */}
          <div className="bg-white dark:bg-card px-6 pt-5 pb-4 relative z-[1]">
            <h1 className="text-[24px] font-bold tracking-tight text-[#030213] dark:text-white leading-tight">
              Newspaper Advertising
            </h1>
            <p className="text-[14px] text-[#717182] max-w-3xl leading-normal font-normal mt-1">
              Discover premium newspaper advertising packages across major publications in India
            </p>

            {/* Count ── line ── Grid/List */}
            <div className="mt-4 flex items-center">
              <div className="h-8 px-4 rounded-full bg-white dark:bg-[#1A1A2E] border border-[#E8E8EF] dark:border-border text-[12px] font-medium flex items-center whitespace-nowrap flex-shrink-0">
                <span className="text-[#030213] dark:text-white  text-[14px] font-bold mr-1.5">{totalCount}</span>
                <span className="text-[#030213] font-semibold text-[11  px]">Premium Placements Available</span>
              </div>
              <div className="flex-1 h-px bg-[#E8E8EF] dark:bg-border mx-4" />
              <div className="hidden lg:flex items-center p-1 bg-[#F5F6FA] dark:bg-[#1A1A2E] rounded-lg border border-[#E8E8EF] dark:border-border flex-shrink-0">
                <button onClick={() => setViewMode('grid')}
                  className={cn('h-7 px-3 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-all',
                    viewMode === 'grid' ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm' : 'text-[#717182] hover:text-[#030213]')}>
                  <LayoutGrid className="w-3.5 h-3.5" />Grid
                </button>
                <div className="w-px h-4 bg-[#E8E8EF] dark:bg-border mx-0.5" />
                <button onClick={() => setViewMode('list')}
                  className={cn('h-7 px-3 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-all',
                    viewMode === 'list' ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm' : 'text-[#717182] hover:text-[#030213]')}>
                  <List className="w-3.5 h-3.5" />List
                </button>
              </div>
            </div>
          </div>

          {/* ━━━ FILTERS ━━━ */}
          <div className="bg-white dark:bg-card border-b border-[#E8E8EF] dark:border-border px-6 py-3 relative z-[40]">
            <div className="flex items-center gap-3 flex-wrap">

              {/* Search */}
              <div className="relative min-w-[220px] max-w-[280px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B0B0C0]" />
                <input type="text" placeholder="Search Newspaper Advertis..."
                  value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full h-10 pl-10 pr-8 text-[16px] bg-[#ececf0]/30 dark:bg-[#1A1A2E] border border-[#E8E8EF] dark:border-border rounded-xl placeholder:text-[#B0B0C0] focus:outline-none focus:ring-1 focus:ring-[#007FFF] font-normal text-[#717182] dark:text-white" />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-[#F5F6FA] rounded-full">
                    <X className="w-3.5 h-3.5 text-[#717182]" />
                  </button>
                )}
              </div>

              {/* Location */}
              <div className="relative" ref={locationRef}>
                <button
                  onClick={() => {
                    setLanguageDropdownOpen(false);
                    setFormatDropdownOpen(false);
                    setSortDropdownOpen(false);
                    setLocationDropdownOpen(prev => !prev);
                  }}
                  className={cn("flex items-center gap-2 h-10 px-4 text-[13px] border rounded-xl transition-colors bg-white dark:bg-card font-medium",
                    selectedLocations.length > 0 ? "border-[#030213] text-[#030213]" : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]")}>
                  <MapPin className="w-4 h-4 text-black font-semibold" />
                  <span className='text-black font-semibold'>Location</span>
                  {selectedLocations.length > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-xl font-bold leading-none">{selectedLocations.length}</span>
                  )}
                </button>
                {locationDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-[50] min-w-[200px]">
                    <div className="p-2 space-y-0.5">
                      {locationOptions.map(o => (
                        <label
                          key={o.value}
                          className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
                          onMouseDown={(e) => {
                            // Prevent the label click from triggering the document mousedown handler
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleLocation(o.value);
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedLocations.includes(o.value)}
                            onChange={() => {}}
                            className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none"
                          />
                          <span className="text-[13px] text-[#030213] dark:text-white">{o.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Language */}
              <div className="relative" ref={languageRef}>
                <button
                  onClick={() => {
                    setLocationDropdownOpen(false);
                    setFormatDropdownOpen(false);
                    setSortDropdownOpen(false);
                    setLanguageDropdownOpen(prev => !prev);
                  }}
                  className={cn("flex items-center gap-2 h-10 px-4 text-[13px] border rounded-xl transition-colors bg-white dark:bg-card font-medium",
                    selectedLanguages.length > 0 ? "border-[#030213] text-[#030213]" : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]")}>
                  <Languages className="w-4 h-4 text-black font-semibold" />
                  <span className="text-black font-semibold">Language</span>
                  {selectedLanguages.length > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-full font-bold leading-none">{selectedLanguages.length}</span>
                  )}
                </button>
                {languageDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-[50] min-w-[200px]">
                    <div className="p-2 space-y-0.5">
                      {languageOptions.map(o => (
                        <label
                          key={o.value}
                          className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
                          onMouseDown={(e) => {
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleLanguage(o.value);
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedLanguages.includes(o.value)}
                            onChange={() => {}}
                            className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none"
                          />
                          <span className="text-[13px] text-[#030213] dark:text-white">{o.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Format */}
              <div className="relative" ref={formatRef}>
                <button
                  onClick={() => {
                    setLocationDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setSortDropdownOpen(false);
                    setFormatDropdownOpen(prev => !prev);
                  }}
                  className={cn("flex items-center gap-2 h-10 px-4 text-[13px] border rounded-xl transition-colors bg-white dark:bg-card font-medium",
                    selectedFormats.length > 0 ? "border-[#030213] text-[#030213]" : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]")}>
                  <Columns3 className="w-4 h-4 text-black font-semibold" />
                  <span className="text-black font-semibold">Format</span>
                  {selectedFormats.length > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-full font-bold leading-none">{selectedFormats.length}</span>
                  )}
                </button>
                {formatDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-[50] min-w-[200px]">
                    <div className="p-2 space-y-0.5">
                      {formatOptions.map(o => (
                        <label
                          key={o.value}
                          className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
                          onMouseDown={(e) => {
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleFormat(o.value);
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedFormats.includes(o.value)}
                            onChange={() => {}}
                            className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none"
                          />
                          <span className="text-[13px] text-[#030213] dark:text-white">{o.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sort */}
              <div className="relative ml-auto" ref={sortRef}>
                <button
                  onClick={() => {
                    setLocationDropdownOpen(false);
                    setLanguageDropdownOpen(false);
                    setFormatDropdownOpen(false);
                    setSortDropdownOpen(prev => !prev);
                  }}
                  className="flex items-center gap-2 h-10 px-4 text-[13px] border border-[#E8E8EF] rounded-xl bg-white dark:bg-card text-[#717182] hover:border-[#030213] hover:text-[#030213] font-medium transition-colors">
                  <span className='text-black font-normal'>Sort by: {sortOption}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {sortDropdownOpen && (
                  <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-[50] min-w-[180px]">
                    <div className="p-2 space-y-0.5">
                      {sortOptions.map(o => (
                        <button
                          key={o}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSortOption(o);
                            setSortDropdownOpen(false);
                          }}
                          className={cn('w-full text-left px-3 py-2.5 text-[13px] rounded-lg hover:bg-[#F5F6FA] transition-colors',
                            sortOption === o ? 'bg-[#F5F6FA] font-medium text-[#030213]' : 'text-[#717182]')}>
                          {o}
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
                {selectedLocations.map(v => (
                  <span key={v} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
                    {v}<button onClick={() => removeFilter('location', v)} className="hover:bg-[#030213]/15 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {selectedLanguages.map(v => (
                  <span key={v} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
                    {v}<button onClick={() => removeFilter('language', v)} className="hover:bg-[#030213]/15 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {selectedFormats.map(v => (
                  <span key={v} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
                    {v}<button onClick={() => removeFilter('format', v)} className="hover:bg-[#030213]/15 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                <button onClick={clearAllFilters} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#d4183d] hover:bg-[#d4183d]/10 rounded-full font-medium">
                  <X className="w-3 h-3" />Clear all
                </button>
              </div>
            )}
          </div>

          {/* ━━━ CARDS ━━━ */}
          <div className="bg-[#F5F6FA] dark:bg-[#030213] relative z-0">
            {isLoading ? (
              <div className="p-6">
                <motion.div className={getGridClasses()} layout>
                  {Array.from({ length: ITEMS_PER_PAGE }, (_, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} layout>
                      <div className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-[#E8E8EF]">
                        <div className="h-44 bg-[#ECECF0] rounded mb-4" />
                        <div className="h-6 bg-[#ECECF0] rounded mb-2" />
                        <div className="h-4 bg-[#ECECF0] rounded mb-4" />
                        <div className="h-10 bg-[#ECECF0] rounded" />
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
                  <p className="text-[#717182] mb-4 max-w-md mx-auto">{error}</p>
                  <button onClick={() => loadNewspapers(currentPage)} className="px-6 py-2 bg-[#030213] text-white rounded-lg hover:bg-[#1a1a2e] font-medium">Try Again</button>
                </div>
              </div>
            ) : filteredNewspapers.length === 0 ? (
              <div className="p-6">
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">{hasActiveFilters ? '🔍' : '📰'}</div>
                  <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">
                    {hasActiveFilters ? 'No matching newspapers' : 'No newspapers found'}
                  </h3>
                  <p className="text-[#717182]">
                    {hasActiveFilters ? 'Try removing some filters to see more results' : 'Try adjusting your search or filters'}
                  </p>
                  <button onClick={clearAllFilters} className="mt-4 px-6 py-2 bg-[#030213] text-white rounded-lg hover:bg-[#1a1a2e] font-medium">Clear Filters</button>
                </div>
              </div>
            ) : (
              <>
                <div className="p-6 min-h-[calc(100vh-400px)]">
                  <AnimatePresence mode="wait">
                    <motion.div key={`${viewMode}-${currentPage}`} className={getGridClasses()}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} layout>
                      {filteredNewspapers.map((newspaper, index) => (
                        <motion.div key={newspaper.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} layout>
                          <NewsCard newspaper={newspaper} onViewDetails={handleViewDetails} viewMode={viewMode} />
                        </motion.div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Pagination */}
                {totalCount > ITEMS_PER_PAGE && (
                  <Card className="mx-6 mb-6">
                    <CardContent className="py-4">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-zinc-600">
                          Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                          <span className="font-medium">{endIndex}</span> of{' '}
                          <span className="font-medium">{totalCount}</span> results
                          <span className="text-zinc-400 ml-1">({ITEMS_PER_PAGE} per page)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground whitespace-nowrap">Go to</span>
                          <Input type="number" min={1} max={totalPages} placeholder="#"
                            className="h-8 w-16 px-2 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007FFF] focus-visible:ring-offset-0 border-zinc-300"
                            onKeyDown={(e) => { if (e.key === 'Enter') { const val = parseInt(e.currentTarget.value); if (!isNaN(val) && val >= 1 && val <= totalPages) { goToPage(val); e.currentTarget.value = ''; } } }} />
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={goToPreviousPage} disabled={!previousPage} className="h-9">
                            <ChevronLeft className="w-4 h-4 mr-1" />Previous
                          </Button>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                              let pageNum;
                              if (totalPages <= 5) pageNum = i + 1;
                              else if (currentPage <= 3) pageNum = i + 1;
                              else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                              else pageNum = currentPage - 2 + i;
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

      {compareList.length > 0 && <CompareBar onCompare={() => setCompareOpen(true)} />}
      <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} />
      <DetailsDrawer open={detailsOpen} onClose={() => setDetailsOpen(false)} newspaper={selectedNewspaper} />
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