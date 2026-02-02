'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { CategoryTabs } from './components/CategoryTabs';
import { FilterBar, FilterState } from './components/FilterBar';
import { ServiceCard } from './components/ServiceCard';
import { ServiceDrawer } from './components/ServiceDrawer';
import { services, getServicesByCategory } from './data/services';
import { Service, ServiceCategory } from './types/service';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';

interface PublicPresencePageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

const initialFilters: FilterState = {
  serviceTypes: [],
  priceRange: [1000, 500000],
  deliveryTimes: [],
  sortBy: 'popularity',
};

// Map service titles to filter categories
const serviceTypeMap: Record<string, string> = {
  'google-review': 'Google Reviews',
  'wikipedia': 'Wikipedia',
  'official-website': 'Website',
  'seo-optimization': 'SEO',
  'bookmyshow': 'BookMyShow',
  'imdb': 'IMDb',
};

function PublicPresencePageContent({ movieId, movieName, userName, userEmail }: PublicPresencePageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
   const [submenuOpen, setSubmenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('reputation');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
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

  const filteredServices = useMemo(() => {
    let result = getServicesByCategory(activeCategory);
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        service =>
          service.title.toLowerCase().includes(query) ||
          service.description.toLowerCase().includes(query) ||
          service.vendor.toLowerCase().includes(query)
      );
    }

    // Service type filter
    if (filters.serviceTypes.length > 0) {
      result = result.filter(service => {
        const serviceType = serviceTypeMap[service.id];
        return serviceType && filters.serviceTypes.includes(serviceType);
      });
    }

    // Price range filter
    result = result.filter(
      service => 
        service.basePrice >= filters.priceRange[0] && 
        service.basePrice <= filters.priceRange[1]
    );

    // Delivery time filter
    if (filters.deliveryTimes.length > 0) {
      result = result.filter(service => {
        const serviceDays = service.deliveryDays;
        return filters.deliveryTimes.some(time => {
          const days = parseInt(time);
          if (time === '3 Days') return serviceDays <= 3;
          if (time === '7 Days') return serviceDays <= 7;
          if (time === '14 Days') return serviceDays <= 14;
          if (time === '30 Days') return serviceDays <= 30;
          return false;
        });
      });
    }

    // Sorting
    switch (filters.sortBy) {
      case 'price-low-high':
        result.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case 'price-high-low':
        result.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case 'fastest':
        result.sort((a, b) => a.deliveryDays - b.deliveryDays);
        break;
      case 'popularity':
      default:
        result.sort((a, b) => b.rating - a.rating);
        break;
    }
    
    return result;
  }, [activeCategory, searchQuery, filters]);

  const handleViewDetails = (service: Service) => {
    setSelectedService(service);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedService(null), 300);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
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
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[120px]">
          <main className="px-6 py-8">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Public Presence & SEO Marketplace
              </h1>
              <p className="text-sm text-gray-600">
                Discover professional services to boost your film&apos;s online presence
              </p>
            </div>

            {/* Category Tabs */}
            <div className="mb-6 lg:mb-8">
              <CategoryTabs 
                activeCategory={activeCategory} 
                onCategoryChange={setActiveCategory} 
              />
            </div>

            {/* Filter Bar */}
            <div className="mb-6 lg:mb-8">
              <FilterBar 
                serviceCount={filteredServices.length}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                filters={filters}
                onFiltersChange={setFilters}
              />
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>

            {/* Empty state */}
            {filteredServices.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600">No services found matching your criteria.</p>
              </div>
            )}
          </main>
        </div>
      </motion.div>

      {/* Service Detail Drawer */}
      <ServiceDrawer
        service={selectedService}
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}

export default function PublicPresencePageClient(props: PublicPresencePageClientProps) {
  return (
    <LayoutProvider>
      <CartProvider>
        <PublicPresencePageContent {...props} />
      </CartProvider>
    </LayoutProvider>
  );
}