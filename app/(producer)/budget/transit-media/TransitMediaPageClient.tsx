// app/script/[id]/transit-media/TransitMediaPageClient.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { TransitMediaCard, type TransitMediaVehicle } from '@/components/transit-media/TransitMediaCard';
import { TransitMediaDetailsDrawer } from '@/components/transit-media/TransitMediaDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { HiOutlineLocationMarker } from "react-icons/hi";
import { CiWallet } from "react-icons/ci";
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { 
  getTransitMediaListing, 
  convertApiVehicleToFrontend,
  type TransitMediaCategory 
} from '@/lib/api/transit-media';

interface TransitMediaPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

// Location options
const locationOptions = [
  'All Cities',
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Pune',
  'Chennai',
];

// Route type options
const routeTypeOptions = [
  'City Center / CBD',
  'IT Parks / Tech Corridors',
  'Airport Routes',
  'Mall Circuits',
];

// Duration discount options
const durationDiscounts = [
  { label: '30 days (10% off)', value: '30', discount: 10 },
  { label: '60 days (15% off)', value: '60', discount: 15 },
  { label: '90+ days (20% off)', value: '90', discount: 20 },
];

// Special features
const specialFeatures = [
  'LED Screens',
  'Backlit',
  'GPS Tracking',
  'Photo Proof',
  'Verified Owner',
];

function TransitMediaPageContent({ movieId, movieName, userName, userEmail }: TransitMediaPageClientProps) {
  // const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [allVehicles, setAllVehicles] = useState<TransitMediaVehicle[]>([]);
  const [categories, setCategories] = useState<TransitMediaCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
    const [submenuOpen, setSubmenuOpen] = useState(false);
    const sidebarExpanded = submenuOpen; 


  // Details Drawer
  const [selectedVehicle, setSelectedVehicle] = useState<TransitMediaVehicle | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Filters
  const [locationOpen, setLocationOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);

  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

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

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Loading transit media vehicles from API...');
      
      // Fetch from backend API
      const apiCategories = await getTransitMediaListing();
      
      if (!apiCategories || apiCategories.length === 0) {
        console.warn('⚠️ No categories returned from API');
        setCategories([]);
        setAllVehicles([]);
        setLoading(false);
        return;
      }

      console.log('✅ Received categories:', apiCategories.length);
      setCategories(apiCategories);

      // Convert API data to frontend format
      const convertedVehicles: TransitMediaVehicle[] = [];
      
      apiCategories.forEach((category) => {
        category.results.forEach((apiVehicle) => {
          const converted = convertApiVehicleToFrontend(
            apiVehicle,
            category.transit_mode
          );
          convertedVehicles.push(converted);
        });
      });

      console.log('✅ Converted vehicles:', convertedVehicles.length);
      setAllVehicles(convertedVehicles);
      
    } catch (err) {
      console.error('❌ Error loading vehicles:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load vehicles';
      setError(errorMessage);
      
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-right',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (vehicle: TransitMediaVehicle) => {
    console.log('👁️ View details for vehicle:', vehicle.id);
    setSelectedVehicle(vehicle);
    setDetailsOpen(true);
  };

  const handleBookNow = (vehicle: TransitMediaVehicle) => {
    console.log('🛒 Book now:', vehicle.id);
    toast.success(`${vehicle.name} added to cart!`, {
      duration: 3000,
      position: 'top-right',
    });
  };

  // const handleSidebarToggle = (isOpen: boolean) => {
  //   setSidebarExpanded(isOpen);
  // };

  const safeMovieId = String(movieId || '');
  const safeMovieName = String(movieName || 'Project');
  const safeUserName = userName ? String(userName) : undefined;
  const safeUserEmail = userEmail ? String(userEmail) : undefined;

  // Generate vehicle categories from API data
  const vehicleCategories = [
    { id: 'all', label: 'All Vehicles' },
    ...categories.map((cat) => ({
      id: cat.transit_mode.toLowerCase().replace(/\s+/g, '-'),
      label: cat.transit_mode,
    })),
  ];

  // Filter vehicles by category
  const filteredVehicles = selectedCategory === 'all' 
    ? allVehicles 
    : allVehicles.filter(v => v.type === selectedCategory);

  // Apply additional filters
  const finalFilteredVehicles = filteredVehicles.filter((vehicle) => {
    // City filter
    if (selectedCity !== 'All Cities' && vehicle.city !== selectedCity) {
      return false;
    }

    // Price range filter
    const vehiclePrice = vehicle.price_per_unit * 1000; // Convert to actual price
    if (vehiclePrice < priceRange[0] || vehiclePrice > priceRange[1]) {
      return false;
    }

    return true;
  });

  // Group by type
  const groupedVehicles = finalFilteredVehicles.reduce((acc, vehicle) => {
    const type = vehicle.type;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(vehicle);
    return acc;
  }, {} as Record<string, TransitMediaVehicle[]>);

  const displayTypes = Object.keys(groupedVehicles).sort();
  const totalVehicles = finalFilteredVehicles.length;

  const hasActiveFilters = selectedCity !== 'All Cities' || 
    selectedRoutes.length > 0 || 
    selectedDurations.length > 0 || 
    selectedFeatures.length > 0;

  const clearFilters = () => {
    setSelectedCity('All Cities');
    setSelectedRoutes([]);
    setPriceRange([0, 500000]);
    setSelectedDurations([]);
    setSelectedFeatures([]);
  };

  const handleRetry = () => {
    loadVehicles();
  };

  return (
    <div className="min-h-screen bg-gray-50">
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
  animate={{ marginLeft: sidebarExpanded ? 240 : 0 }}
  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
>
        <div className="pt-[120px]">
          {/* Category Tabs */}
          <div className="bg-white px-6 py-4">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {vehicleCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0",
                    selectedCategory === category.id
                      ? "bg-gray-900 text-white"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                  )}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filters Bar */}
          <div className="bg-white px-6 py-3 border-t-4 border-gray-200">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-900 whitespace-nowrap flex items-center gap-2">
                <span className="text-gray-400">⚙</span>
                FILTERS:
              </span>
              
              {/* Location Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setLocationOpen(!locationOpen);
                    setPricingOpen(false);
                    setFeaturesOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 whitespace-nowrap"
                >
                  <span><HiOutlineLocationMarker /></span>
                  <span>Location</span>
                  <ChevronDown className={cn("w-3 h-3 transition-transform", locationOpen && "rotate-180")} />
                </button>
                
                <AnimatePresence>
                  {locationOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 mt-2 w-[280px] bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50"
                    >
                      <h3 className="font-semibold text-sm mb-3">Route & Location</h3>
                      
                      <div className="mb-4">
                        <label className="text-xs text-gray-600 mb-1 block">City</label>
                        <select
                          value={selectedCity}
                          onChange={(e) => setSelectedCity(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          {locationOptions.map((city) => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-gray-600 mb-2 block">Route Type</label>
                        <div className="space-y-2">
                          {routeTypeOptions.map((route) => (
                            <label key={route} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedRoutes.includes(route)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedRoutes([...selectedRoutes, route]);
                                  } else {
                                    setSelectedRoutes(selectedRoutes.filter(r => r !== route));
                                  }
                                }}
                                className="w-4 h-4 text-blue-600"
                              />
                              <span className="text-sm text-gray-700">{route}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Pricing Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setPricingOpen(!pricingOpen);
                    setLocationOpen(false);
                    setFeaturesOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 whitespace-nowrap"
                >
                  <span><CiWallet /></span>
                  <span>Pricing</span>
                  <ChevronDown className={cn("w-3 h-3 transition-transform", pricingOpen && "rotate-180")} />
                </button>
                
                <AnimatePresence>
                  {pricingOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 mt-2 w-[300px] bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50"
                    >
                      <h3 className="font-semibold text-sm mb-3">Pricing Range</h3>
                      
                      <div className="mb-4">
                        <p className="text-xs text-gray-600 mb-2">
                          Daily Rate: ₹{priceRange[0].toLocaleString()} - ₹{priceRange[1].toLocaleString()}
                        </p>
                        <input
                          type="range"
                          min="0"
                          max="500000"
                          value={priceRange[1]}
                          onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                          className="w-full"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-gray-600 mb-2 block">Duration Discounts</label>
                        <div className="space-y-2">
                          {durationDiscounts.map((duration) => (
                            <label key={duration.value} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedDurations.includes(duration.value)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedDurations([...selectedDurations, duration.value]);
                                  } else {
                                    setSelectedDurations(selectedDurations.filter(d => d !== duration.value));
                                  }
                                }}
                                className="w-4 h-4 text-blue-600"
                              />
                              <span className="text-sm text-gray-700">{duration.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Features Filter */}
              <div className="relative">
                <button
                  onClick={() => {
                    setFeaturesOpen(!featuresOpen);
                    setLocationOpen(false);
                    setPricingOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 whitespace-nowrap"
                >
                  <span>⚙️</span>
                  <span>Features</span>
                  <ChevronDown className={cn("w-3 h-3 transition-transform", featuresOpen && "rotate-180")} />
                </button>
                
                <AnimatePresence>
                  {featuresOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 mt-2 w-[250px] bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50"
                    >
                      <h3 className="font-semibold text-sm mb-3">Special Features</h3>
                      
                      <div className="space-y-2">
                        {specialFeatures.map((feature) => (
                          <label key={feature} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedFeatures.includes(feature)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedFeatures([...selectedFeatures, feature]);
                                } else {
                                  setSelectedFeatures(selectedFeatures.filter(f => f !== feature));
                                }
                              }}
                              className="w-4 h-4 text-blue-600"
                            />
                            <span className="text-sm text-gray-700">{feature}</span>
                          </label>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {hasActiveFilters && (
                <button 
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap"
                >
                  ✕ Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
                <p className="text-gray-600 text-lg">Loading transit media vehicles...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="text-red-500 text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Failed to Load Vehicles</h3>
                <p className="text-gray-600 mb-6 max-w-md text-center">{error}</p>
                <button
                  onClick={handleRetry}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : totalVehicles === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="text-gray-400 text-6xl mb-4">🚗</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Vehicles Available</h3>
                <p className="text-gray-600 mb-6">
                  {hasActiveFilters 
                    ? 'Try adjusting your filters to see more results.' 
                    : 'No vehicles available for this category.'}
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-8">
                {displayTypes.map((type, typeIndex) => {
                  const typeVehicles = groupedVehicles[type] || [];
                  
                  if (typeVehicles.length === 0) return null;

                  return (
                    <div key={type}>
                      {/* Category Separator Line */}
                      {typeIndex > 0 && (
                        <div className="-mx-6 border-t-2 border-gray-300 -mt-4 mb-8"></div>
                      )}

                      {/* Section Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <h2 className="text-lg font-bold text-gray-900 uppercase">
                            {type.replace('-', ' ')}
                          </h2>
                          <span className="text-sm text-gray-500">
                            ({typeVehicles.length})
                          </span>
                        </div>
                        <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap">
                          View all
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {typeVehicles.slice(0, 8).map((vehicle, index) => (
                          <motion.div
                            key={vehicle.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <TransitMediaCard
                              vehicle={vehicle}
                              onViewDetails={handleViewDetails}
                              onBookNow={handleBookNow}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Details Drawer */}
      <TransitMediaDetailsDrawer
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedVehicle(null);
        }}
        vehicle={selectedVehicle}
      />
    </div>
  );
}

export default function TransitMediaPageClient(props: TransitMediaPageClientProps) {
  const safeProps = {
    movieId: String(props.movieId || ''),
    movieName: String(props.movieName || 'Project'),
    userName: props.userName ? String(props.userName) : undefined,
    userEmail: props.userEmail ? String(props.userEmail) : undefined,
  };

  return (
    <CartProvider>
      <LayoutProvider>
        <TransitMediaPageContent {...safeProps} />
      </LayoutProvider>
    </CartProvider>
  );
}