'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { HoardingCard } from '@/components/hoarding/HoardingCard';
import { DetailDrawer } from '@/components/hoarding/DetailDrawer';
import { FilterDropdown } from '@/components/hoarding/FilterDropdown';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { Category, Hoarding } from '@/types';
import { StaticImageData } from 'next/image';
import Image from 'next/image';
import {
  ChevronRight,
  Search,
  X,
  Grid3X3,
  List,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Import category images
import categoryAll from '@/public/hoarding/category-all.jpg';
import categoryHoarding from '@/public/hoarding/category-hoarding.jpg';
import categoryBusShelter from '@/public/hoarding/category-bus-shelter.jpg';
import categoryDigitalOoh from '@/public/hoarding/category-digital-ooh.jpg';
import categoryDigitalBus from '@/public/hoarding/category-digital-bus.jpg';
import categorySkywalk from '@/public/hoarding/category-skywalk.jpg';
import categoryPoleKiosk from '@/public/hoarding/category-pole-kiosk.jpg';
import categoryMetroPillar from '@/public/hoarding/category-metro-pillar.jpg';
import categoryMetroStation from '@/public/hoarding/category-metro-station.jpg';
import categoryRailway from '@/public/hoarding/category-railway.jpg';

// Import hoarding images
import hoarding1 from '@/public/hoarding/hoarding-1.jpg';
import hoarding2 from '@/public/hoarding/hoarding-2.jpg';
import hoarding3 from '@/public/hoarding/hoarding-3.jpg';
import busShelter1 from '@/public/hoarding/bus-shelter-1.jpg';

interface HoardingPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

// Data
const categories: Category[] = [
  { id: 'all', name: 'All Ad Format', image: categoryAll },
  { id: 'hoarding', name: 'Hoarding', image: categoryHoarding },
  { id: 'bus-shelter', name: 'Bus Shelter', image: categoryBusShelter },
  { id: 'digital-ooh', name: 'Digital OOH', image: categoryDigitalOoh },
  { id: 'digital-bus', name: 'Digital Bus Shelter', image: categoryDigitalBus },
  { id: 'skywalk', name: 'Skywalk', image: categorySkywalk },
  { id: 'pole-kiosk', name: 'Pole Kiosk', image: categoryPoleKiosk },
  { id: 'metro-pillar', name: 'Metro Pillar', image: categoryMetroPillar },
  { id: 'metro-station', name: 'Metro Station', image: categoryMetroStation },
  { id: 'railway', name: 'Railway Station', image: categoryRailway },
];

const hoardingsData: Hoarding[] = [
  {
    id: 'OOH12345',
    type: 'Hoarding',
    litType: 'Back LIT',
    name: 'Bandra West Prime Location',
    location: 'Linking Road, Bandra West, Mumbai',
    company: 'Mumbai Outdoor Media',
    companyShort: 'MOM',
    verified: true,
    size: '40x20 ft',
    impressions: '250K/day',
    price: 5000,
    rating: 4.5,
    available: true,
    image: hoarding1,
    category: 'hoarding',
  },
  {
    id: 'OOH12346',
    type: 'Hoarding',
    litType: 'LED',
    name: 'Andheri East IT Park',
    location: 'MIDC, Andheri East, Mumbai',
    company: 'Digital Displays India',
    companyShort: 'DDI',
    verified: true,
    size: '30x15 ft',
    impressions: '180K/day',
    price: 8500,
    rating: 4.7,
    available: true,
    image: hoarding2,
    category: 'hoarding',
  },
  {
    id: 'OOH12347',
    type: 'Hoarding',
    litType: 'Back LIT',
    name: 'Connaught Place Central',
    location: 'Connaught Place, Inner Circle, Delhi',
    company: 'Capital Outdoor Solutions',
    companyShort: 'COS',
    verified: true,
    size: '50x20 ft',
    impressions: '320K/day',
    price: 6500,
    rating: 4.3,
    available: true,
    image: hoarding1,
    category: 'hoarding',
  },
  {
    id: 'OOH12348',
    type: 'Hoarding',
    litType: 'Front LIT',
    name: 'Bangalore Airport Road',
    location: 'NH 44, Near Airport, Bangalore',
    company: 'Airport Media Group',
    companyShort: 'AMG',
    verified: true,
    size: '60x30 ft',
    impressions: '400K/day',
    price: 7200,
    rating: 4.8,
    available: true,
    image: hoarding3,
    directOwner: true,
    category: 'hoarding',
  },
  {
    id: 'BS001',
    type: 'Bus Shelter',
    litType: 'Back LIT',
    name: 'Bandra Bus Shelter - Linking Ro...',
    location: 'Linking Road Bus Stop, Bandra West...',
    company: 'Mumbai Bus Shelter Med...',
    companyShort: 'BSM',
    verified: true,
    size: '6x4 ft',
    impressions: '45K/day',
    price: 1200,
    rating: 4.4,
    available: true,
    image: busShelter1,
    category: 'bus-shelter',
  },
  {
    id: 'BS002',
    type: 'Bus Shelter',
    litType: 'Back LIT',
    name: 'Connaught Place Bus Shelter',
    location: 'Rajiv Chowk Bus Stop, CP, Delhi',
    company: 'Capital Transit Media',
    companyShort: 'CTM',
    verified: true,
    size: '6x4 ft',
    impressions: '52K/day',
    price: 1400,
    rating: 4.6,
    available: true,
    image: busShelter1,
    category: 'bus-shelter',
  },
];

// Filter options
const cityOptions = ['All Cities', 'Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Chennai'];
const priceOptions = ['Any Price', '₹1,000 - ₹5,000', '₹5,000 - ₹10,000', '₹10,000+'];
const litTypeOptions = ['LIT Type', 'Back LIT', 'Front LIT', 'LED', 'Non-LIT'];
const specOptions = ['Specifications', 'Premium', 'Standard', 'Economy'];
const impressionOptions = ['Any Impressions', '100K+/day', '200K+/day', '300K+/day'];

function HoardingPageContent({ movieId, movieName, userName, userEmail }: HoardingPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedHoarding, setSelectedHoarding] = useState<Hoarding | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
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

  // Filter states
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedPrice, setSelectedPrice] = useState('Any Price');
  const [selectedLitType, setSelectedLitType] = useState('LIT Type');
  const [selectedSpec, setSelectedSpec] = useState('Specifications');
  const [selectedImpressions, setSelectedImpressions] = useState('Any Impressions');

  // Debug props
  useEffect(() => {
    console.log('🔍 HoardingPageContent Props:', {
      movieId: { value: movieId, type: typeof movieId },
      movieName: { value: movieName, type: typeof movieName },
      userName: { value: userName, type: typeof userName },
      userEmail: { value: userEmail, type: typeof userEmail },
    });
  }, [movieId, movieName, userName, userEmail]);

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleLocationFilter = (location: string) => {
    setSelectedCity(location);
  };

  const filteredHoardings = hoardingsData.filter(h => {
    const matchesCategory = selectedCategory === 'all' || h.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = selectedCity === 'All Cities' || h.location.includes(selectedCity);
    return matchesCategory && matchesSearch && matchesCity;
  });

  const groupedHoardings = filteredHoardings.reduce((acc, h) => {
    if (!acc[h.type]) acc[h.type] = [];
    acc[h.type].push(h);
    return acc;
  }, {} as Record<string, Hoarding[]>);

  // ✅ CRITICAL: Ensure all string props are actually strings
  const safeMovieId = String(movieId || '');
  const safeMovieName = String(movieName || 'Project');
  const safeUserName = userName ? String(userName) : undefined;
  const safeUserEmail = userEmail ? String(userEmail) : undefined;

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
        <div className="pt-[200px]">
          {/* Main Content */}
          <main className="py-6 lg:py-8 px-4 md:px-6 lg:px-8 max-w-[1800px] mx-auto">
            {/* Prime Outdoor Inventory Section */}
            <div className="mb-6 lg:mb-8">
              <h1 className="text-xl lg:text-2xl font-bold text-foreground mb-2">Prime Outdoor Inventory</h1>
              <p className="text-sm lg:text-base text-muted-foreground">
                Explore our premium selection of hoardings, billboards, and digital screens across top cities.
              </p>
            </div>

            {/* Category Filters */}
            <div className="flex gap-3 lg:gap-6 mb-6 lg:mb-8 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className="flex flex-col items-center gap-1.5 lg:gap-2 flex-shrink-0 group"
                >
                  <div className={cn(
                    "w-12 h-12 md:w-14 md:h-14 lg:w-[72px] lg:h-[72px] rounded-full overflow-hidden border-2 transition-all relative",
                    selectedCategory === cat.id
                      ? "border-primary ring-2 ring-primary ring-offset-2"
                      : "border-transparent group-hover:border-muted-foreground/30"
                  )}>
                    <Image 
                      src={cat.image} 
                      alt={cat.name} 
                      fill
                      className="object-cover"
                    />
                  </div>
                  <span className={cn(
                    "text-[9px] md:text-[10px] lg:text-xs font-medium text-center whitespace-nowrap max-w-14 md:max-w-16 lg:max-w-20 truncate",
                    selectedCategory === cat.id ? "text-primary" : "text-foreground"
                  )}>
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-semibold text-foreground">
                {filteredHoardings.length} Hoardings Available
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                    viewMode === 'grid' 
                      ? "bg-muted text-foreground" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Grid3X3 className="w-4 h-4" />
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                    viewMode === 'list' 
                      ? "bg-muted text-foreground" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <List className="w-4 h-4" />
                  List
                </button>
              </div>
            </div>

            {/* Hoardings Grid by Category */}
            {Object.entries(groupedHoardings).map(([type, items]) => (
              <div key={type} className="mb-8 lg:mb-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base lg:text-lg font-bold text-foreground">{type}</h2>
                    <span className="text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      {items.length}
                    </span>
                  </div>
                  <button className="flex items-center gap-1 text-primary text-sm font-medium hover:text-primary/80 transition-colors">
                    View All
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <motion.div 
                  className={cn(
                    "grid gap-4 lg:gap-6 transition-all duration-300",
                    sidebarExpanded
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
                  )}
                  layout
                >
                  {items.map((hoarding, index) => (
                    <motion.div
                      key={hoarding.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <HoardingCard
                        hoarding={hoarding}
                        onClick={() => setSelectedHoarding(hoarding)}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            ))}

            {/* Empty State */}
            {filteredHoardings.length === 0 && (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No hoardings found matching your criteria.</p>
              </div>
            )}
          </main>
        </div>
      </motion.div>

      {/* Detail Drawer */}
      <AnimatePresence>
        {selectedHoarding && (
          <DetailDrawer
            hoarding={selectedHoarding}
            onClose={() => setSelectedHoarding(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HoardingPageClient(props: HoardingPageClientProps) {
  // ✅ Ensure all props are strings with extra safety
  const safeProps = {
    movieId: String(props.movieId || ''),
    movieName: String(props.movieName || 'Project'),
    userName: props.userName ? String(props.userName) : undefined,
    userEmail: props.userEmail ? String(props.userEmail) : undefined,
  };

  return (
    <CartProvider>
      <LayoutProvider>
        <HoardingPageContent {...safeProps} />
      </LayoutProvider>
    </CartProvider>
  );
}