//   'use client';
//   import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
//   import { useRouter } from 'next/navigation';
//   import { useVirtualizer } from '@tanstack/react-virtual';
//   import { NewsAgency, newsAgencyAPI } from '@/features/newspaper/api/newsAgency';
// import apiClient from '@/lib/api-client';
//   import { NewsCard } from '@/components/magazines/NewsCard';
//   import { CompareBar } from '@/features/newspaper/components/CompareBar';
//   import { CompareDrawer } from '@/features/newspaper/components/CompareDrawer';
// import {MagazineDetailsDrawer} from "@/components/magazines/MagazineDetailsDrawer";
//   import { CartDrawer } from '@/features/newspaper/components/CartDrawer';
//   import { useNewspaperStore } from '@/store/useNewspaperStore';
//   import { useCartStore } from '@/store/useCartStore';
//   import { useLayoutStore } from '@/store/useLayoutStore';
//   import { ScriptMediaTopbarSlot } from '@/components/layout/nav/ScriptMediaTopbarSlot';
//   import toast from 'react-hot-toast';
//   import { cn } from '@/lib/utils';
//   import {
//     AlertCircle, X, ChevronDown, LayoutGrid, List,
//     Search, MapPin, Languages, LayoutPanelTop, Loader2
//   } from 'lucide-react';
//   // ─────────────────────────────────────────────
//   //  CONSTANTS
//   // ─────────────────────────────────────────────
//   const ITEMS_PER_PAGE = 12;

//   // How many columns at each breakpoint — must match Tailwind grid-cols below
//   // Used to compute row counts for the virtualizer
//   const COLS_DEFAULT   = 4; // xl:grid-cols-4
//   const COLS_SIDEBAR   = 3; // lg:grid-cols-3 (sidebar expanded)

//   // Estimated card height in px — virtualizer uses this to size rows.
//   // Tune this to match your actual NewsCard height.
//   const CARD_HEIGHT_PX = 380;
//   const ROW_GAP_PX     = 20; // gap-5 = 20px

//   // ─────────────────────────────────────────────
//   //  TYPES
//   // ─────────────────────────────────────────────
//   interface MagazinePageClientProps {
//     movieId?: string;
//     movieName?: string;
//     userName?: string;
//     userEmail?: string;
//   }
//   type ViewMode = 'grid' | 'list';
//   interface FilterOption { label: string; value: string; }
//   interface PaginationPage { next: number | null; previous: number | null; }
//   interface NewspaperAPIResponse {
//     status_code: number;
//     status: boolean;
//     message: string;
//     data: {
//       count: number;
//       total_count: number;
//       links: { next: string | null; previous: string | null };
//       page: PaginationPage;
//       results: NewsAgency[];
//     };
//   }

//   // ─────────────────────────────────────────────
//   //  INNER COMPONENT
//   // ─────────────────────────────────────────────
//   function MagazinePageContent({ movieId, movieName, userName, userEmail }: MagazinePageClientProps) {
//     const router = useRouter();
//     const sidebarExpanded = useLayoutStore((s) => s.sidebarExpanded);

//     // ── Data state ──
//     const [newspapers, setNewspapers] = useState<NewsAgency[]>([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [isFetchingMore, setIsFetchingMore] = useState(false);
//     const [error, setError] = useState<string | null>(null);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [nextPage, setNextPage] = useState<number | null>(null);
//     const [totalCount, setTotalCount] = useState(0);
//     const [hasMore, setHasMore] = useState(true);

//     // ── UI state ──
//     const [actualUserName, setActualUserName] = useState(userName || 'User');
//     const [actualUserEmail, setActualUserEmail] = useState(userEmail || 'user@example.com');
//     const [searchQuery, setSearchQuery] = useState('');
//     const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
//     const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
//     const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
//     const [sortOption, setSortOption] = useState('Popular');
//     const [viewMode, setViewMode] = useState<ViewMode>('grid');
//     const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
//     const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
//     const [formatDropdownOpen, setFormatDropdownOpen] = useState(false);
//     const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
//     const [compareOpen, setCompareOpen] = useState(false);
//     const [detailsOpen, setDetailsOpen] = useState(false);
//     const [selectedNewspaper, setSelectedNewspaper] = useState<NewsAgency | null>(null);
//     const [cartOpen, setCartOpen] = useState(false);

//     const openCart = useCallback(() => setCartOpen(true), []);

//     // ── Refs ──
//     const locationRef     = useRef<HTMLDivElement>(null);
//     const languageRef     = useRef<HTMLDivElement>(null);
//     const formatRef       = useRef<HTMLDivElement>(null);
//     const sortRef         = useRef<HTMLDivElement>(null);
//     const isFetchingRef   = useRef(false);             // guard against double-fetches
//     const scrollParentRef = useRef<HTMLDivElement>(null); // virtualizer scroll container

//     const { compareList } = useNewspaperStore();
//     const cartCount = useCartStore((s) => s.cartCount);

//     // ── Filter options ──
//     const locationOptions: FilterOption[] = [
//       { label: 'Mumbai', value: 'Mumbai' },
//       { label: 'Delhi', value: 'Delhi' },
//       { label: 'Bangalore', value: 'Bangalore' },
//       { label: 'Pune', value: 'Pune' },
//       { label: 'Pan India', value: 'Pan India' },
//     ];
//     const languageOptions: FilterOption[] = [
//       { label: 'English', value: 'English' },
//       { label: 'Hindi', value: 'Hindi' },
//       { label: 'Multi-language', value: 'Multi-language' },
//     ];
//     const formatOptions: FilterOption[] = [
//       { label: 'Full Page', value: 'Full Page' },
//       { label: 'Half Page', value: 'Half Page' },
//       { label: 'Quarter Page', value: 'Quarter Page' },
//       { label: 'Jacket/Cover', value: 'Jacket/Cover' },
//     ];
//     const sortOptions = ['Popular', 'Price: Low to High', 'Price: High to Low', 'Highest Reach', 'Newest'];

//     // ── Close dropdowns on outside click ──
//     useEffect(() => {
//       function handleClickOutside(e: MouseEvent) {
//         const t = e.target as Node;
//         if (locationDropdownOpen && locationRef.current && !locationRef.current.contains(t)) setLocationDropdownOpen(false);
//         if (languageDropdownOpen && languageRef.current && !languageRef.current.contains(t)) setLanguageDropdownOpen(false);
//         if (formatDropdownOpen   && formatRef.current   && !formatRef.current.contains(t))   setFormatDropdownOpen(false);
//         if (sortDropdownOpen     && sortRef.current     && !sortRef.current.contains(t))     setSortDropdownOpen(false);
//       }
//       document.addEventListener('mousedown', handleClickOutside);
//       return () => document.removeEventListener('mousedown', handleClickOutside);
//     }, [locationDropdownOpen, languageDropdownOpen, formatDropdownOpen, sortDropdownOpen]);

//     // ── Auth ──
//     useEffect(() => {
//       fetchUserProfile();
//     }, []);

//     const fetchUserProfile = async () => {
//       try {
//         const res: any = await apiClient.get('/api/users/profile/');
//         const u = res.data ?? res.user ?? res;
//         const name  = u.name || u.username || u.first_name || u.full_name || u.display_name
//           || (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : null) || 'User';
//         const email = u.email || u.mobile_number || u.phone || u.phone_number || u.contact || 'user@example.com';
//         setActualUserName(name);
//         setActualUserEmail(email);
//       } catch (e) {
//         console.error('❌ Profile fetch failed:', e);
//       }
//     };


//     // ── Reset + reload when search changes ──
//     useEffect(() => {
//       setNewspapers([]);
//       setCurrentPage(1);
//       setNextPage(null);
//       setHasMore(true);
//       setError(null);
//       isFetchingRef.current = false;
//       loadPage(1, true);
//     }, [searchQuery]);

//     // ── Core fetch ──
//     const loadPage = async (page: number, isReset = false) => {
//       if (isFetchingRef.current) return;
//       isFetchingRef.current = true;
//       try {
//         if (isReset) setIsLoading(true);
//         else setIsFetchingMore(true);
//         setError(null);

//         const params: any = {
//           media_type: 'newsagency',
//           page,
//           page_size: ITEMS_PER_PAGE,
//         };
//         if (searchQuery.trim()) params.search = searchQuery.trim();

//         const api = await newsAgencyAPI.getListingDetails(params);

//         if (!api.data.results?.length) {
//           if (isReset) { setError('No newspapers available.'); setNewspapers([]); setTotalCount(0); }
//           setHasMore(false);
//         } else {
//           const batch = api.data.results.slice(0, ITEMS_PER_PAGE);
//           setNewspapers(prev => isReset ? batch : [...prev, ...batch]);
//           setTotalCount(api.data.total_count);
//           setNextPage(api.data.page.next);
//           setHasMore(api.data.page.next !== null);
//         }
//       } catch (e: any) {
//         if (e.message?.includes('Session expired') || e.message?.includes('Please login')) {
//           toast.error('Session expired.');
//           setTimeout(() => router.push('/auth/login'), 1500);
//         } else {
//           setError(e.message || 'Failed to load.');
//           if (!isReset) toast.error('Failed to load more');
//         }
//       } finally {
//         setIsLoading(false);
//         setIsFetchingMore(false);
//         isFetchingRef.current = false;
//       }
//     };


//     // ── Filter logic ──
//     const toggleLocation = useCallback((v: string) => setSelectedLocations(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]), []);
//     const toggleLanguage = useCallback((v: string) => setSelectedLanguages(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]), []);
//     const toggleFormat   = useCallback((v: string) => setSelectedFormats  (p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]), []);

//     const removeFilter = (type: 'location' | 'language' | 'format', value: string) => {
//       if (type === 'location') setSelectedLocations(p => p.filter(x => x !== value));
//       if (type === 'language') setSelectedLanguages(p => p.filter(x => x !== value));
//       if (type === 'format')   setSelectedFormats  (p => p.filter(x => x !== value));
//     };

//     const clearAllFilters = () => {
//       setSelectedLocations([]); setSelectedLanguages([]); setSelectedFormats([]);
//       setSearchQuery(''); setSortOption('Popular');
//     };

//     const hasActiveFilters = selectedLocations.length > 0 || selectedLanguages.length > 0 || selectedFormats.length > 0;

//     // ── Memoised client-side filtering ──
//     // Only recomputes when newspapers list or filter selections change
//     const filteredNewspapers = useMemo(() => {
//       return newspapers.filter((n) => {
//         if (selectedLocations.length > 0) {
//           const loc = [n.location, n.city].filter(Boolean).join(' ').toLowerCase();
//           const ok = selectedLocations.some(s => {
//             const sl = s.toLowerCase();
//             return sl === 'pan india'
//               ? loc.includes('pan india') || loc.includes('national') || loc.includes('all india')
//               : loc.includes(sl);
//           });
//           if (!ok) return false;
//         }
//         if (selectedLanguages.length > 0) {
//           const lang = (n.language || '').toLowerCase();
//           const ok = selectedLanguages.some(s => {
//             const sl = s.toLowerCase();
//             return sl === 'multi-language'
//               ? lang.includes(',') || lang.includes('multi') || lang.includes('bilingual')
//               : lang.includes(sl);
//           });
//           if (!ok) return false;
//         }
//         if (selectedFormats.length > 0) {
//           let names: string[] = [];
//           if (typeof n.ad_formats === 'string') names = [n.ad_formats.toLowerCase()];
//           else if (n.ad_formats && typeof n.ad_formats === 'object') {
//             Object.entries(n.ad_formats).forEach(([cat, fmts]) => {
//               names.push(cat.toLowerCase());
//               if (Array.isArray(fmts)) fmts.forEach(f => {
//                 if (f.name)     names.push(f.name.toLowerCase());
//                 if (f.category) names.push(f.category.toLowerCase());
//               });
//             });
//           }
//           if (n.format) names.push(n.format.toLowerCase());
//           if (n.name)   names.push(n.name.toLowerCase());
//           const combined = names.join(' ');
//           const ok = selectedFormats.some(s => {
//             const sl = s.toLowerCase();
//             return combined.includes(sl) || combined.includes(sl.replace('/', ' '));
//           });
//           if (!ok) return false;
//         }
//         return true;
//       });
//     }, [newspapers, selectedLocations, selectedLanguages, selectedFormats]);

//     // ─────────────────────────────────────────────
//     //  VIRTUALIZER SETUP
//     //
//     //  Strategy: chunk the flat filtered list into ROWS,
//     //  then virtualise the rows (not individual cards).
//     //  Only ~5-8 rows are in the DOM at any time regardless
//     //  of total card count — solving the perf problem.
//     // ─────────────────────────────────────────────
//     const cols = viewMode === 'list' ? 1 : (sidebarExpanded ? COLS_SIDEBAR : COLS_DEFAULT);

//     // Split flat cards into rows of `cols` cards each
//     const rows = useMemo(() => {
//       const result: NewsAgency[][] = [];
//       for (let i = 0; i < filteredNewspapers.length; i += cols) {
//         result.push(filteredNewspapers.slice(i, i + cols));
//       }
//       return result;
//     }, [filteredNewspapers, cols]);

//     const rowHeight = viewMode === 'list' ? 140 : CARD_HEIGHT_PX;

//     const virtualizer = useVirtualizer({
//       count: rows.length,
//       getScrollElement: () => scrollParentRef.current,
//       estimateSize: () => rowHeight + ROW_GAP_PX,
//       overscan: 3, // render 3 extra rows above/below viewport — prevents flash on fast scroll
//     });

//     const virtualRows = virtualizer.getVirtualItems();

//     // ── Trigger next page when near bottom of virtualised list ──
//     useEffect(() => {
//       if (!virtualRows.length) return;
//       const lastRow = virtualRows[virtualRows.length - 1];
//       // If the last virtual row is within 3 rows of the total, fetch more
//       if (lastRow.index >= rows.length - 3 && hasMore && !isFetchingRef.current) {
//         const next = nextPage ?? currentPage + 1;
//         setCurrentPage(next);
//         loadPage(next, false);
//       }
//     }, [virtualRows, rows.length, hasMore, nextPage, currentPage]);

//     // ─────────────────────────────────────────────
//     //  GRID CLASSES (for row layout inside each virtual row)
//     // ─────────────────────────────────────────────
//     const rowGridClass = viewMode === 'list'
//       ? 'flex flex-col'
//       : cn(
//           'grid gap-5',
//           sidebarExpanded
//             ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
//             : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
//         );

//     // Skeleton grid class (for initial loading)
//     const skeletonGridClass = cn(
//       'grid gap-5',
//       sidebarExpanded
//         ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
//         : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
//     );

//     /* ═══════════════════════ RENDER ═══════════════════════ */
//     return (
//       <>
//         <ScriptMediaTopbarSlot
//           projectName={movieName || 'Project'}
//           cartCount={cartCount}
//           onOpenCart={openCart}
//         />

//         <div className="min-h-screen bg-background">
//           <div>

//             {/* ━━━ HEADER ━━━ */}
//             <div className="bg-white dark:bg-card px-6 py-3 relative z-1">
//               <h1 className="text-[24px] font-bold tracking-tight text-black dark:text-white leading-tight">
//                 Magazines Advertising
//               </h1>
//               <p className="text-[14px] text-[#717182] max-w-3xl leading-normal font-normal mt-1">
//                 Advertise in leading entertainment and lifestyle magazines
//               </p>
//               <div className="mt-4 flex items-center">
//                 <div className="h-8 px-4 rounded-full bg-white dark:bg-[#1A1A2E] border border-[#E8E8EF] dark:border-border flex items-center whitespace-nowrap shrink-0">
//                   <span className="text-[#030213] dark:text-white text-[12px] font-bold mr-1.5">{totalCount}</span>
//                   <span className="text-[#030213] font-medium text-[12px]">Premium Placements Available</span>
//                 </div>
//                 <div className="flex-1 h-px bg-[#E8E8EF] dark:bg-border mx-4" />
//                 <div className="hidden lg:flex items-center p-1 bg-[#F5F6FA] dark:bg-[#1A1A2E] rounded-lg border border-[#E8E8EF] dark:border-border shrink-0">
//                   <button onClick={() => setViewMode('grid')}
//                     className={cn('h-7 px-3 rounded-md text-[12px] font-medium flex items-center gap-1.5 transition-all',
//                       viewMode === 'grid' ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm' : 'text-[#717182] hover:text-[#030213]')}>
//                     <LayoutGrid className="w-3.5 h-3.5" />Grid
//                   </button>
//                   <div className="w-px h-4 bg-[#E8E8EF] dark:bg-border mx-0.5" />
//                   <button onClick={() => setViewMode('list')}
//                     className={cn('h-7 px-3 rounded-md text-[12px] font-medium flex items-center gap-1.5 transition-all',
//                       viewMode === 'list' ? 'bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm' : 'text-[#717182] hover:text-[#030213]')}>
//                     <List className="w-3.5 h-3.5" />List
//                   </button>
//                 </div>
//               </div>
//             </div>

//             {/* ━━━ FILTERS ━━━ */}
//             <div className="bg-white dark:bg-card border-b border-[#E8E8EF] dark:border-border px-6 pb-3 pt-2 relative z-40">
//               <div className="flex items-center gap-3 flex-wrap">

//                 {/* Search */}
//                 <div className="relative min-w-50 max-w-70">
//                   <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#B0B0C0]" />
//                   <input type="text" placeholder="Search Magazines Advertis..."
//                     value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
//                     className="w-full h-[36px] pl-[36px] pr-[12px] py-[4px] text-[14px] rounded-[10px] bg-[#ECECF0]/30 border border-[rgba(56,56,56,0.11)] text-[#717182] placeholder:text-[#717182] font-normal focus:outline-none focus:ring-0" />
//                   {searchQuery && (
//                     <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-[#F5F6FA] rounded-full">
//                       <X className="w-3.5 h-3.5 text-[#717182]" />
//                     </button>
//                   )}
//                 </div>

//                 {/* Location */}
//                 <div className="relative" ref={locationRef}>
//                   <button onClick={() => { setLanguageDropdownOpen(false); setFormatDropdownOpen(false); setSortDropdownOpen(false); setLocationDropdownOpen(p => !p); }}
//                     className={cn("flex items-center gap-2 h-10 px-4 text-[14px] border rounded-xl transition-colors bg-white dark:bg-card font-medium",
//                       selectedLocations.length > 0 ? "border-[#030213] text-[#030213]" : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]")}>
//                     <MapPin className="w-4 h-4 text-black" />
//                     <span className="text-black text-[14px] font-medium">Location</span>
//                     {selectedLocations.length > 0 && <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-xl font-bold">{selectedLocations.length}</span>}
//                   </button>
//                   {locationDropdownOpen && (
//                     <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-50 min-w-[200px]">
//                       <div className="p-2 space-y-0.5">
//                         {locationOptions.map(o => (
//                           <label key={o.value} className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
//                             onMouseDown={e => e.stopPropagation()} onClick={e => { e.preventDefault(); e.stopPropagation(); toggleLocation(o.value); }}>
//                             <input type="checkbox" checked={selectedLocations.includes(o.value)} onChange={() => {}} className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none" />
//                             <span className="text-[13px] text-[#030213] dark:text-white">{o.label}</span>
//                           </label>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Language */}
//                 <div className="relative" ref={languageRef}>
//                   <button onClick={() => { setLocationDropdownOpen(false); setFormatDropdownOpen(false); setSortDropdownOpen(false); setLanguageDropdownOpen(p => !p); }}
//                     className={cn("flex items-center gap-2 h-10 px-4 text-[14px] border rounded-xl transition-colors bg-white dark:bg-card font-medium",
//                       selectedLanguages.length > 0 ? "border-[#030213] text-[#030213]" : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]")}>
//                     <Languages className="w-4 h-4 text-black" />
//                     <span className="text-black text-[14px] font-medium">Language</span>
//                     {selectedLanguages.length > 0 && <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-full font-bold">{selectedLanguages.length}</span>}
//                   </button>
//                   {languageDropdownOpen && (
//                     <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-50 min-w-[200px]">
//                       <div className="p-2 space-y-0.5">
//                         {languageOptions.map(o => (
//                           <label key={o.value} className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
//                             onMouseDown={e => e.stopPropagation()} onClick={e => { e.preventDefault(); e.stopPropagation(); toggleLanguage(o.value); }}>
//                             <input type="checkbox" checked={selectedLanguages.includes(o.value)} onChange={() => {}} className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none" />
//                             <span className="text-[13px] text-[#030213] dark:text-white">{o.label}</span>
//                           </label>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Format */}
//                 <div className="relative" ref={formatRef}>
//                   <button onClick={() => { setLocationDropdownOpen(false); setLanguageDropdownOpen(false); setSortDropdownOpen(false); setFormatDropdownOpen(p => !p); }}
//                     className={cn("flex items-center gap-2 h-10 px-4 text-[14px] border rounded-xl transition-colors bg-white dark:bg-card font-medium",
//                       selectedFormats.length > 0 ? "border-[#030213] text-[#030213]" : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]")}>
//                     <LayoutPanelTop className="w-4 h-4 text-black" />
//                     <span className="text-black text-[14px] font-medium">Format</span>
//                     {selectedFormats.length > 0 && <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-full font-bold">{selectedFormats.length}</span>}
//                   </button>
//                   {formatDropdownOpen && (
//                     <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-50 min-w-[200px]">
//                       <div className="p-2 space-y-0.5">
//                         {formatOptions.map(o => (
//                           <label key={o.value} className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
//                             onMouseDown={e => e.stopPropagation()} onClick={e => { e.preventDefault(); e.stopPropagation(); toggleFormat(o.value); }}>
//                             <input type="checkbox" checked={selectedFormats.includes(o.value)} onChange={() => {}} className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none" />
//                             <span className="text-[13px] text-[#030213] dark:text-white">{o.label}</span>
//                           </label>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Sort */}
//                 <div className="relative ml-auto" ref={sortRef}>
//                   <button onClick={() => { setLocationDropdownOpen(false); setLanguageDropdownOpen(false); setFormatDropdownOpen(false); setSortDropdownOpen(p => !p); }}
//                     className="flex items-center gap-2 h-10 px-4 text-[14px] border border-[#E8E8EF] rounded-xl bg-white dark:bg-card hover:border-[#030213] font-medium transition-colors">
//                     <span className="text-black text-[14px] font-normal">Sort by: {sortOption}</span>
//                     <ChevronDown className="w-4 h-4" />
//                   </button>
//                   {sortDropdownOpen && (
//                     <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-50 min-w-[180px]">
//                       <div className="p-2 space-y-0.5">
//                         {sortOptions.map(o => (
//                           <button key={o} onMouseDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); setSortOption(o); setSortDropdownOpen(false); }}
//                             className={cn('w-full text-left px-3 py-2.5 text-[14px] rounded-lg hover:bg-[#F5F6FA] transition-colors',
//                               sortOption === o ? 'bg-[#F5F6FA] font-medium text-[#030213]' : 'text-[#717182]')}>
//                             {o}
//                           </button>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Active filter tags */}
//               {hasActiveFilters && (
//                 <div className="flex items-center gap-2 mt-3 flex-wrap">
//                   {selectedLocations.map(v => (
//                     <span key={v} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
//                       {v}<button onClick={() => removeFilter('location', v)} className="hover:bg-[#030213]/15 rounded-full p-0.5"><X className="w-3 h-3" /></button>
//                     </span>
//                   ))}
//                   {selectedLanguages.map(v => (
//                     <span key={v} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
//                       {v}<button onClick={() => removeFilter('language', v)} className="hover:bg-[#030213]/15 rounded-full p-0.5"><X className="w-3 h-3" /></button>
//                     </span>
//                   ))}
//                   {selectedFormats.map(v => (
//                     <span key={v} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
//                       {v}<button onClick={() => removeFilter('format', v)} className="hover:bg-[#030213]/15 rounded-full p-0.5"><X className="w-3 h-3" /></button>
//                     </span>
//                   ))}
//                   <button onClick={clearAllFilters} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#d4183d] hover:bg-[#d4183d]/10 rounded-full font-medium">
//                     <X className="w-3 h-3" />Clear all
//                   </button>
//                 </div>
//               )}
//             </div>

//             {/* ━━━ CARDS — Virtualised ━━━ */}
//             <div className="bg-[#F5F6FA] dark:bg-[#030213] relative z-0">

//               {/* Initial loading skeleton */}
//               {isLoading ? (
//                 <div className="p-6">
//                   <div className={skeletonGridClass}>
//                     {Array.from({ length: ITEMS_PER_PAGE }, (_, i) => (
//                       <div key={i} className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-[#E8E8EF]">
//                         <div className="h-44 bg-[#ECECF0] rounded mb-4" />
//                         <div className="h-6 bg-[#ECECF0] rounded mb-2" />
//                         <div className="h-4 bg-[#ECECF0] rounded mb-4" />
//                         <div className="h-10 bg-[#ECECF0] rounded" />
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//               ) : error && newspapers.length === 0 ? (
//                 <div className="p-6 text-center py-20">
//                   <div className="flex justify-center mb-4"><AlertCircle className="w-16 h-16 text-[#d4183d]" /></div>
//                   <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">Unable to Load Newspapers</h3>
//                   <p className="text-[#717182] mb-4 max-w-md mx-auto">{error}</p>
//                   <button onClick={() => loadPage(1, true)} className="px-6 py-2 bg-[#030213] text-white rounded-lg hover:bg-[#1a1a2e] font-medium">Try Again</button>
//                 </div>

//               ) : filteredNewspapers.length === 0 ? (
//                 <div className="p-6 text-center py-20">
//                   <div className="text-6xl mb-4">{hasActiveFilters ? '🔍' : '📰'}</div>
//                   <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">
//                     {hasActiveFilters ? 'No matching newspapers' : 'No newspapers found'}
//                   </h3>
//                   <p className="text-[#717182]">{hasActiveFilters ? 'Try removing some filters' : 'Try adjusting your search'}</p>
//                   <button onClick={clearAllFilters} className="mt-4 px-6 py-2 bg-[#030213] text-white rounded-lg hover:bg-[#1a1a2e] font-medium">Clear Filters</button>
//                 </div>

//               ) : (
//                 /*
//                 * ─────────────────────────────────────────
//                 *  VIRTUALISED SCROLL CONTAINER
//                 *
//                 *  - Fixed height viewport; only visible rows
//                 *    are mounted in the DOM (overscan: 3 extra)
//                 *  - Total number of DOM nodes stays constant
//                 *    at ~(visibleRows + overscan*2) * cols
//                 *    regardless of how many cards are loaded
//                 *  - translateY positions each row correctly
//                 *    without rendering the rows in between
//                 * ─────────────────────────────────────────
//                 */
//                 <div
//                   ref={scrollParentRef}
//                   className="overflow-auto"
//                   style={{ height: 'calc(100vh - 280px)' }}   // fixed viewport height
//                 >
//                   {/* Total height spacer — tells the browser how tall the full list is */}
//                   <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }} className="px-6 py-6">

//                     {virtualRows.map(virtualRow => {
//                       const rowCards = rows[virtualRow.index];
//                       if (!rowCards) return null;

//                       return (
//                         <div
//                           key={virtualRow.key}
//                           data-index={virtualRow.index}
//                           ref={virtualizer.measureElement}  // lets virtualizer measure actual height
//                           style={{
//                             position: 'absolute',
//                             top: 24,
//                             left: 24,
//                             right: 24,
//                             transform: `translateY(${virtualRow.start}px)`,
//                           }}
//                         >
//                           {/* Row of cards */}
//                           <div className={cn(rowGridClass, 'pb-5')}>
//                             {rowCards.map((newspaper, colIndex) => (
//                               <div key={newspaper.id}>
//                                 <NewsCard
//                                   newspaper={newspaper}
//                                   onViewDetails={n => { setSelectedNewspaper(n); setDetailsOpen(true); }}
//                                   viewMode={viewMode}
//                                 />
//                               </div>
//                             ))}
//                           </div>
//                         </div>
//                       );
//                     })}

//                     {/* ── Loading more spinner — positioned after all rows ── */}
//                     {isFetchingMore && (
//                       <div
//                         style={{
//                           position: 'absolute',
//                           top: virtualizer.getTotalSize() + 8,
//                           left: 0, right: 0,
//                         }}
//                         className="flex items-center justify-center py-8 gap-3"
//                       >
//                         <Loader2 className="w-5 h-5 animate-spin text-[#030213] dark:text-white" />
//                         <span className="text-[14px] text-[#717182] font-medium">Loading more placements...</span>
//                       </div>
//                     )}

//                     {/* ── End of results ── */}
//                     {!hasMore && !isFetchingMore && (
//                       <div
//                         style={{
//                           position: 'absolute',
//                           top: virtualizer.getTotalSize() + 8,
//                           left: 0, right: 0,
//                         }}
//                         className="flex items-center justify-center py-8 gap-4"
//                       >
//                         <div className="h-px flex-1 bg-[#E8E8EF] dark:bg-border max-w-[140px]" />
//                         <span className="text-[12px] text-[#B0B0C0] font-medium tracking-wide uppercase">
//                           All {totalCount} placements shown
//                         </span>
//                         <div className="h-px flex-1 bg-[#E8E8EF] dark:bg-border max-w-[140px]" />
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {compareList.length > 0 && <CompareBar onCompare={() => setCompareOpen(true)} />}
//           <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} />
//           <MagazineDetailsDrawer
//             open={detailsOpen}
//             onClose={() => setDetailsOpen(false)}
//             magazine={selectedNewspaper}
//             onAddToCart={(data) => console.log('Add to cart:', data)}
//             onCompare={(id) => console.log('Compare:', id)}
//             onSave={(id) => console.log('Save:', id)}
//           />
//           <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
//         </div>
//       </>
//     );
//   }

//   export default function MagazinePage(props: MagazinePageClientProps) {
//     return <MagazinePageContent {...props} />;
//   }



"use client";

import { NewsCard } from "@/features/newspaper/components/NewsCard";
import { MagazineDetailsDrawer } from "@/components/magazines/MagazineDetailsDrawer";
import { PublicationListingPage } from "@/features/newspaper/components/PublicationListingPage";
import { PublicationPageClientProps } from "@/features/newspaper/config/types";
import { DetailsDrawer } from "@/features/newspaper/components/DetailsDrawer";

export default function MagazinePageClient(props: PublicationPageClientProps) {
  return (
    <PublicationListingPage
      {...props}
      config={{
        mediaType: "magazine",
        title: "Magazines Advertising",
        subtitle: "Advertise in leading entertainment and lifestyle magazines",
        searchPlaceholder: "Search Magazines Advertis...",
        emptyLabel: "magazines",
      
        CardComponent: NewsCard,
        DetailsDrawerComponent: DetailsDrawer,
        detailsPropName: "magazine",
      }}
    />
  );
}