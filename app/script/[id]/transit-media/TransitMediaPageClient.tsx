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
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface TransitMediaPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

// Vehicle type categories
const vehicleCategories = [
  { id: 'all', label: 'All Vehicles' },
  { id: 'autorickshaw', label: 'Auto Rickshaw' },
  { id: 'tricycle', label: 'Tricycle' },
  { id: 'cab', label: 'Cab' },
  { id: 'bus', label: 'Bus' },
  { id: 'metro', label: 'Metro Train' },
  { id: 'mobile-van', label: 'Mobile Van' },
];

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
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [allVehicles, setAllVehicles] = useState<TransitMediaVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  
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

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    setLoading(true);
    try {
      // Mock data
      const mockVehicles: TransitMediaVehicle[] = [
        // Auto Rickshaw (5 items)
        {
          id: '1',
          type: 'autorickshaw',
          name: 'Premium Auto Rickshaw Branding',
          branding_type: 'Backlit 4-Side',
          location: 'Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 50,
          price_per_unit: 2.5,
          original_price: 5625,
          discount_percentage: 15,
          rating: 4.8,
          total_reviews: 124,
          verified: true,
          provider: 'Transit Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
          availability: 150,
        },
        {
          id: '2',
          type: 'autorickshaw',
          name: 'Premium Auto Rickshaw Branding',
          branding_type: 'Backlit 4-Side',
          location: 'Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 50,
          price_per_unit: 2.5,
          original_price: 5625,
          discount_percentage: 15,
          rating: 4.8,
          total_reviews: 124,
          verified: true,
          provider: 'Transit Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
          availability: 150,
        },
        {
          id: '3',
          type: 'autorickshaw',
          name: 'Premium Auto Rickshaw Branding',
          branding_type: 'Backlit 4-Side',
          location: 'Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 50,
          price_per_unit: 2.5,
          original_price: 5625,
          discount_percentage: 15,
          rating: 4.8,
          total_reviews: 124,
          verified: true,
          provider: 'Transit Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
          availability: 150,
        },
        {
          id: '4',
          type: 'autorickshaw',
          name: 'Premium Auto Rickshaw Branding',
          branding_type: 'Backlit 4-Side',
          location: 'Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 50,
          price_per_unit: 2.5,
          original_price: 5625,
          discount_percentage: 15,
          rating: 4.8,
          total_reviews: 124,
          verified: true,
          provider: 'Transit Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
          availability: 150,
        },
        {
          id: '5',
          type: 'autorickshaw',
          name: 'Premium Auto Rickshaw Branding',
          branding_type: 'Backlit 4-Side',
          location: 'Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 50,
          price_per_unit: 2.5,
          original_price: 5625,
          discount_percentage: 15,
          rating: 4.8,
          total_reviews: 124,
          verified: true,
          provider: 'Transit Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
          availability: 150,
        },

        // Tricycle (5 items)
        {
          id: '6',
          type: 'tricycle',
          name: 'E-Tricycle - 360° Backlit Branding',
          branding_type: '360° Backlit',
          location: 'Dadar, Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 15,
          price_per_unit: 1.2,
          original_price: 12000,
          discount_percentage: 20,
          rating: 4.6,
          total_reviews: 67,
          verified: true,
          provider: 'Green Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400',
          availability: 45,
        },
        {
          id: '7',
          type: 'tricycle',
          name: 'E-Tricycle - 360° Backlit Branding 2',
          branding_type: '360° Backlit',
          location: 'Dadar, Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 15,
          price_per_unit: 1.2,
          original_price: 12000,
          discount_percentage: 20,
          rating: 4.5,
          total_reviews: 72,
          verified: true,
          provider: 'Green Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400',
          availability: 45,
        },
        {
          id: '8',
          type: 'tricycle',
          name: 'E-Tricycle - 360° Backlit Branding 3',
          branding_type: '360° Backlit',
          location: 'Dadar, Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 15,
          price_per_unit: 1.2,
          original_price: 12000,
          discount_percentage: 20,
          rating: 4.7,
          total_reviews: 77,
          verified: true,
          provider: 'Green Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400',
          availability: 45,
        },
        {
          id: '9',
          type: 'tricycle',
          name: 'E-Tricycle - 360° Backlit Branding 4',
          branding_type: '360° Backlit',
          location: 'Dadar, Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 15,
          price_per_unit: 1.2,
          original_price: 12000,
          discount_percentage: 20,
          rating: 4.6,
          total_reviews: 82,
          verified: true,
          provider: 'Green Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400',
          availability: 45,
        },
        {
          id: '10',
          type: 'tricycle',
          name: 'E-Tricycle - 360° Backlit Branding 5',
          branding_type: '360° Backlit',
          location: 'Dadar, Mumbai, Maharashtra',
          city: 'Mumbai',
          state: 'Maharashtra',
          min_units: 15,
          price_per_unit: 1.2,
          original_price: 12000,
          discount_percentage: 20,
          rating: 4.6,
          total_reviews: 67,
          verified: true,
          provider: 'Green Media',
          provider_type: 'Transit Media',
          image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400',
          availability: 45,
        },
      ];

      setAllVehicles(mockVehicles);
      console.log('✅ Loaded vehicles:', mockVehicles.length);
    } catch (error) {
      console.error('❌ Error loading vehicles:', error);
      toast.error('Failed to load vehicles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (vehicle: TransitMediaVehicle) => {
    setSelectedVehicle(vehicle);
    setDetailsOpen(true);
  };

  const handleBookNow = (vehicle: TransitMediaVehicle) => {
    console.log('Book now:', vehicle);
    toast.success('Added to cart!');
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const safeMovieId = String(movieId || '');
  const safeMovieName = String(movieName || 'Project');
  const safeUserName = userName ? String(userName) : undefined;
  const safeUserEmail = userEmail ? String(userEmail) : undefined;

  // Filter vehicles
  const filteredVehicles = selectedCategory === 'all' 
    ? allVehicles 
    : allVehicles.filter(v => v.type === selectedCategory);

  // Group by type
  const groupedVehicles = filteredVehicles.reduce((acc, vehicle) => {
    const type = vehicle.type;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(vehicle);
    return acc;
  }, {} as Record<string, TransitMediaVehicle[]>);

  const displayTypes = Object.keys(groupedVehicles).sort();
  const totalVehicles = filteredVehicles.length;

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar movieId={safeMovieId} onDepartmentToggle={handleSidebarToggle} />
      
      <TopBar 
        sidebarExpanded={sidebarExpanded}
        userName={safeUserName}
        userEmail={safeUserEmail}
        movieName={safeMovieName}
        pageName="Transit Media"
        showFilters={false}
      />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220 
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* ADJUSTED PADDING: pt-[120px] when filters are hidden (64px top bar + 56px second row) */}
        <div className="pt-[120px]">
          {/* Header Title */}
          <div className="bg-white px-6 py-4">
            <h1 className="text-lg font-bold text-gray-900">Transit Media Inventory</h1>
          </div>

          {/* Category Tabs */}
          <div className="bg-white px-6 py-4 border-t border-gray-200">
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
          <div className="bg-white px-6 py-3 border-t border-gray-200">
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
                  <span>📍</span>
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
                  <span>💰</span>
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
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : totalVehicles === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No vehicles available for this category.</p>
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
                          <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap">
                            View all {typeVehicles.length} agencies
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                        <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap">
                          View all
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {typeVehicles.slice(0, 4).map((vehicle, index) => (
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