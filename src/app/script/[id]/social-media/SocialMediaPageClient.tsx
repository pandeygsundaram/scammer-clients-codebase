'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { SocialMediaCard, type SocialMediaInfluencer } from '@/components/social-media/SocialMediaCard';
import { SocialMediaDetailsDrawer } from '@/components/social-media/SocialMediaDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { AlertCircle, Grid3x3, List, X, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

interface SocialMediaPageClientProps {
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

const platformOptions: FilterOption[] = [
  { label: 'YouTube', value: 'youtube' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Twitter', value: 'twitter' },
  { label: 'TikTok', value: 'tiktok' },
];

const typeOptions: FilterOption[] = [
  { label: 'Creator', value: 'creator' },
  { label: 'Business', value: 'business' },
];

const categoryOptions: FilterOption[] = [
  { label: 'Podcast', value: 'podcast' },
  { label: 'Viral Content', value: 'viral' },
  { label: 'Paparazzi', value: 'paparazzi' },
  { label: 'Reviews', value: 'reviews' },
  { label: 'Vlogger', value: 'vlogger' },
];

function SocialMediaPageContent({ movieId, movieName, userName, userEmail }: SocialMediaPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [allInfluencers, setAllInfluencers] = useState<SocialMediaInfluencer[]>([]);
  const [filteredInfluencers, setFilteredInfluencers] = useState<SocialMediaInfluencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  const [selectedInfluencer, setSelectedInfluencer] = useState<SocialMediaInfluencer | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState('Popular');
  
  // Dropdown states
  const [platformDropdownOpen, setPlatformDropdownOpen] = useState(false);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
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
    'Most Followers',
    'Newest',
  ];

  useEffect(() => {
    const fetchInfluencers = async () => {
      setLoading(true);
      
      const mockInfluencers: SocialMediaInfluencer[] = [
        {
          id: '1',
          type: 'business',
          name: 'The Film Podcast',
          role_type: 'Business',
          category: 'Podcast',
          location: 'Mumbai',
          city: 'Mumbai',
          state: 'Maharashtra',
          description: 'Leading Indian cinema podcast featuring in-depth conversations with filmmakers, actors, and technicians. Known for quality long-form content.',
          followers: {
            youtube: '520K',
            meta: '280K',
            twitter: '85K',
            threads: '45K',
          },
          price_starts_from: '₹95k',
          focus_area: 'Educator',
          focus_details: 'Podcast, Long-form Content',
          languages: ['English', 'Hindi'],
          response_time: '8h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400',
        },
        {
          id: '2',
          type: 'creator',
          name: 'Priya Sharma',
          role_type: 'Creator',
          category: 'Viral Content',
          location: 'Hyderabad',
          city: 'Hyderabad',
          state: 'Telangana',
          description: 'Entertainment influencer specializing in viral reels, trending content, and brand collaborations.',
          followers: {
            meta: '1.4M',
            youtube: '680K',
            tiktok: '920K',
          },
          price_starts_from: '₹120k',
          focus_area: 'Entertainer',
          focus_details: 'Viral Content, Dance Content',
          languages: ['English', 'Hindi'],
          response_time: '1h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
        },
        {
          id: '3',
          type: 'business',
          name: 'Kannada Pichhar',
          role_type: 'Business',
          category: 'Paparazzi',
          location: 'Bengaluru',
          city: 'Bengaluru',
          state: 'Karnataka',
          description: 'Premier Kannada entertainment paparazzi channel. Fastest in breaking celebrity news and exclusive content.',
          followers: {
            youtube: '2.1M',
            meta: '1.2M',
          },
          price_starts_from: '₹180k',
          focus_area: 'Entertainer',
          focus_details: 'Paparazzi Channel, Viral Content',
          languages: ['English', 'Hindi'],
          response_time: '2h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        },
        {
          id: '4',
          type: 'creator',
          name: 'Rajesh Kumar',
          role_type: 'Creator',
          category: 'Honest Reviews',
          location: 'Mysuru',
          city: 'Mysuru',
          state: 'Karnataka',
          description: 'Popular film reviewer and content creator focusing on honest reviews and in-depth analysis.',
          followers: {
            youtube: '850K',
            meta: '620K',
          },
          price_starts_from: '₹85k',
          focus_area: 'Vlogger',
          focus_details: 'Honest Reviews, High Production',
          languages: ['English', 'Hindi'],
          response_time: '2h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        },
        {
          id: '5',
          type: 'creator',
          name: 'Cinema Vlogger Ar',
          role_type: 'Creator',
          category: 'Vlogger',
          location: 'Chennai',
          city: 'Chennai',
          state: 'Tamil Nadu',
          description: 'Film industry vlogger providing exclusive behind-the-scenes access and interviews.',
          followers: {
            youtube: '740K',
            meta: '490K',
          },
          price_starts_from: '₹98k',
          focus_area: 'Vlogger',
          focus_details: 'Vlogger, Exclusive Access',
          languages: ['English', 'Hindi'],
          response_time: '3h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        },
      ];

      setAllInfluencers(mockInfluencers);
      setFilteredInfluencers(mockInfluencers);
      setLoading(false);
      toast.success(`Loaded ${mockInfluencers.length} influencers`);
    };

    fetchInfluencers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedPlatforms, selectedTypes, selectedCategories, sortOption, allInfluencers]);

  const applyFilters = () => {
    let filtered = [...allInfluencers];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (influencer) =>
          influencer.name.toLowerCase().includes(query) ||
          influencer.description.toLowerCase().includes(query) ||
          influencer.category.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (selectedTypes.length > 0) {
      filtered = filtered.filter((influencer) =>
        selectedTypes.some(type => influencer.type.toLowerCase() === type.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((influencer) =>
        selectedCategories.some(cat => influencer.category.toLowerCase().includes(cat.toLowerCase()))
      );
    }

    // Sort
    switch (sortOption) {
      case 'Price: Low to High':
        filtered.sort((a, b) => {
          const priceA = parseFloat(a.price_starts_from.replace(/[^\d]/g, ''));
          const priceB = parseFloat(b.price_starts_from.replace(/[^\d]/g, ''));
          return priceA - priceB;
        });
        break;
      case 'Price: High to Low':
        filtered.sort((a, b) => {
          const priceA = parseFloat(a.price_starts_from.replace(/[^\d]/g, ''));
          const priceB = parseFloat(b.price_starts_from.replace(/[^\d]/g, ''));
          return priceB - priceA;
        });
        break;
      default:
        break;
    }

    setFilteredInfluencers(filtered);
  };

  const handleViewProfile = (influencer: SocialMediaInfluencer) => {
    setSelectedInfluencer(influencer);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const removeFilter = (type: 'platform' | 'type' | 'category', value: string) => {
    switch (type) {
      case 'platform':
        setSelectedPlatforms(prev => prev.filter(p => p !== value));
        break;
      case 'type':
        setSelectedTypes(prev => prev.filter(t => t !== value));
        break;
      case 'category':
        setSelectedCategories(prev => prev.filter(c => c !== value));
        break;
    }
  };

  const clearAllFilters = () => {
    setSelectedPlatforms([]);
    setSelectedTypes([]);
    setSelectedCategories([]);
    setSearchQuery('');
    setSortOption('Popular');
  };

  const hasActiveFilters = selectedPlatforms.length > 0 || selectedTypes.length > 0 || selectedCategories.length > 0;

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
       onCloseSubmenu={handleCloseSubmenu}   // ✅ new prop
        onToggleSubmenu={handleToggleSubmenu} // ✅ optional if you want toggle
        sidebarExpanded={sidebarExpanded}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Social Media"
        searchPlaceholder="Search influencers..."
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
            <h1 className="text-lg font-semibold text-foreground mb-1">Social Media Influencers</h1>
            <p className="text-sm text-muted-foreground">
              Connect with top-tier creators and businesses to amplify your film&apos;s reach
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-muted border border-border rounded-full">
                <span className="text-sm font-semibold text-foreground">{filteredInfluencers.length}</span>
                <span className="text-xs text-muted-foreground">Influencers Available</span>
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
                  placeholder="Search influencers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 pl-9 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Type Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setTypeDropdownOpen(!typeDropdownOpen);
                    setPlatformDropdownOpen(false);
                    setCategoryDropdownOpen(false);
                    setSortDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Type
                  {selectedTypes.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {selectedTypes.length}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {typeDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[200px]">
                    <div className="p-2 space-y-1">
                      {typeOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedTypes.includes(option.value)}
                            onChange={() => toggleType(option.value)}
                            className="w-4 h-4 rounded border-border"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Category Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setCategoryDropdownOpen(!categoryDropdownOpen);
                    setPlatformDropdownOpen(false);
                    setTypeDropdownOpen(false);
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

              {/* Sort */}
              <div className="relative ml-auto">
                <button
                  onClick={() => {
                    setSortDropdownOpen(!sortDropdownOpen);
                    setPlatformDropdownOpen(false);
                    setTypeDropdownOpen(false);
                    setCategoryDropdownOpen(false);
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
                {selectedTypes.map((type) => (
                  <span
                    key={type}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-full"
                  >
                    {typeOptions.find(t => t.value === type)?.label}
                    <button
                      onClick={() => removeFilter('type', type)}
                      className="hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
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
            ) : filteredInfluencers.length === 0 ? (
              <div className="text-center py-20">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="w-16 h-16 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No influencers found</h3>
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
                  {filteredInfluencers.map((influencer, index) => (
                    <motion.div
                      key={influencer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <SocialMediaCard
                        influencer={influencer}
                        onViewProfile={handleViewProfile}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>

      <SocialMediaDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        influencer={selectedInfluencer}
      />

      {/* Click outside to close dropdowns */}
      {(platformDropdownOpen || typeDropdownOpen || categoryDropdownOpen || sortDropdownOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setPlatformDropdownOpen(false);
            setTypeDropdownOpen(false);
            setCategoryDropdownOpen(false);
            setSortDropdownOpen(false);
          }}
        />
      )}
    </div>
  );
}

export default function SocialMediaPageClient(props: SocialMediaPageClientProps) {
  return (
    <LayoutProvider>
      <CartProvider>
        <SocialMediaPageContent {...props} />
      </CartProvider>
    </LayoutProvider>
  );
}