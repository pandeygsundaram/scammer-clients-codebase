'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';

export interface FilterState {
  serviceTypes: string[];
  priceRange: [number, number];
  deliveryTimes: string[];
  sortBy: string;
}

interface FilterBarProps {
  serviceCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

const serviceTypeOptions = [
  'Google Reviews',
  'Wikipedia',
  'SEO',
  'Website',
  'BookMyShow',
  'IMDb',
];

const deliveryOptions = ['3 Days', '7 Days', '14 Days', '30 Days'];

const popularityOptions = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-low-high', label: 'Price: Low to High' },
  { value: 'price-high-low', label: 'Price: High to Low' },
  { value: 'fastest', label: 'Fastest Delivery' },
];

const MIN_PRICE = 1000;
const MAX_PRICE = 500000;

export function FilterBar({ 
  serviceCount, 
  searchQuery, 
  onSearchChange,
  filters,
  onFiltersChange 
}: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [localPriceRange, setLocalPriceRange] = useState<[number, number]>(filters.priceRange);

  useEffect(() => {
    setLocalPriceRange(filters.priceRange);
  }, [filters.priceRange]);

  const handleServiceTypeToggle = (type: string) => {
    const newTypes = filters.serviceTypes.includes(type)
      ? filters.serviceTypes.filter(t => t !== type)
      : [...filters.serviceTypes, type];
    onFiltersChange({ ...filters, serviceTypes: newTypes });
  };

  const handleDeliveryToggle = (time: string) => {
    const newTimes = filters.deliveryTimes.includes(time)
      ? filters.deliveryTimes.filter(t => t !== time)
      : [...filters.deliveryTimes, time];
    onFiltersChange({ ...filters, deliveryTimes: newTimes });
  };

  const handlePriceRangeChange = (values: number[]) => {
    setLocalPriceRange([values[0], values[1]]);
  };

  const handlePriceRangeCommit = () => {
    onFiltersChange({ ...filters, priceRange: localPriceRange });
  };

  const handleSortChange = (value: string) => {
    onFiltersChange({ ...filters, sortBy: value });
    setOpenDropdown(null);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getServiceTypeLabel = () => {
    if (filters.serviceTypes.length === 0) return 'Service Type';
    if (filters.serviceTypes.length === 1) return filters.serviceTypes[0];
    return `${filters.serviceTypes.length} Selected`;
  };

  const getPriceRangeLabel = () => {
    if (filters.priceRange[0] === MIN_PRICE && filters.priceRange[1] === MAX_PRICE) {
      return 'Price Range';
    }
    return `${formatPrice(filters.priceRange[0])} - ${formatPrice(filters.priceRange[1])}`;
  };

  const getDeliveryLabel = () => {
    if (filters.deliveryTimes.length === 0) return 'Delivery';
    if (filters.deliveryTimes.length === 1) return filters.deliveryTimes[0];
    return `${filters.deliveryTimes.length} Selected`;
  };

  const getPopularityLabel = () => {
    const option = popularityOptions.find(o => o.value === filters.sortBy);
    return option?.label || 'Popularity';
  };

  return (
    <div className="border-t border-b border-border py-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Service count */}
        <div className="flex-shrink-0">
          <h3 className="text-lg font-semibold text-foreground">
            {serviceCount} Services Available
          </h3>
        </div>

        {/* Divider */}
        <div className="hidden lg:block h-8 w-px bg-border" />

        {/* Search and filters */}
        <div className="flex flex-col sm:flex-row flex-1 gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-10 pl-10 pr-10 text-sm bg-muted border border-border rounded-lg placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-muted-foreground/20 rounded transition-colors"
              >
                <X className="w-3 h-3 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Filter dropdowns */}
          <div className="flex flex-wrap gap-2">
            {/* Service Type - Checkbox */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'serviceType' ? null : 'serviceType')}
                className={cn(
                  'filter-btn',
                  (openDropdown === 'serviceType' || filters.serviceTypes.length > 0) && 'active'
                )}
              >
                <span className="whitespace-nowrap">{getServiceTypeLabel()}</span>
                <ChevronDown className={cn('w-4 h-4 transition-transform', openDropdown === 'serviceType' && 'rotate-180')} />
              </button>

              <AnimatePresence>
                {openDropdown === 'serviceType' && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-1 w-[220px] bg-card border border-border rounded-lg shadow-lg z-50 py-2 overflow-hidden"
                    >
                      <div className="px-3 py-2 text-sm font-semibold text-foreground border-b border-border mb-1">
                        Service Categories
                      </div>
                      {serviceTypeOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => handleServiceTypeToggle(option)}
                          className="w-full px-3 py-2.5 text-left text-sm hover:bg-muted transition-colors flex items-center gap-3"
                        >
                          <div className={cn(
                            'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
                            filters.serviceTypes.includes(option)
                              ? 'bg-primary border-primary'
                              : 'border-border bg-background'
                          )}>
                            {filters.serviceTypes.includes(option) && (
                              <Check className="w-3 h-3 text-primary-foreground" />
                            )}
                          </div>
                          <span className="text-foreground">{option}</span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Price Range - Slider */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'priceRange' ? null : 'priceRange')}
                className={cn(
                  'filter-btn',
                  (openDropdown === 'priceRange' || filters.priceRange[0] !== MIN_PRICE || filters.priceRange[1] !== MAX_PRICE) && 'active'
                )}
              >
                <span className="whitespace-nowrap">{getPriceRangeLabel()}</span>
                <ChevronDown className={cn('w-4 h-4 transition-transform', openDropdown === 'priceRange' && 'rotate-180')} />
              </button>

              <AnimatePresence>
                {openDropdown === 'priceRange' && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => { handlePriceRangeCommit(); setOpenDropdown(null); }} />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-1 w-[280px] bg-card border border-border rounded-lg shadow-lg z-50 p-4 overflow-hidden"
                    >
                      <div className="text-sm font-semibold text-foreground mb-4">
                        Price Range
                      </div>
                      <div className="px-1">
                        <Slider
                          value={localPriceRange}
                          min={MIN_PRICE}
                          max={MAX_PRICE}
                          step={1000}
                          onValueChange={handlePriceRangeChange}
                          onValueCommit={handlePriceRangeCommit}
                          className="w-full"
                        />
                      </div>
                      <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                        <span>{formatPrice(localPriceRange[0])}</span>
                        <span>{formatPrice(localPriceRange[1])}</span>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Delivery - Checkbox */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'delivery' ? null : 'delivery')}
                className={cn(
                  'filter-btn',
                  (openDropdown === 'delivery' || filters.deliveryTimes.length > 0) && 'active'
                )}
              >
                <span className="whitespace-nowrap">{getDeliveryLabel()}</span>
                <ChevronDown className={cn('w-4 h-4 transition-transform', openDropdown === 'delivery' && 'rotate-180')} />
              </button>

              <AnimatePresence>
                {openDropdown === 'delivery' && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-1 w-[180px] bg-card border border-border rounded-lg shadow-lg z-50 py-2 overflow-hidden"
                    >
                      <div className="px-3 py-2 text-sm font-semibold text-foreground border-b border-border mb-1">
                        Delivery Time
                      </div>
                      {deliveryOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => handleDeliveryToggle(option)}
                          className="w-full px-3 py-2.5 text-left text-sm hover:bg-muted transition-colors flex items-center gap-3"
                        >
                          <div className={cn(
                            'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
                            filters.deliveryTimes.includes(option)
                              ? 'bg-primary border-primary'
                              : 'border-border bg-background'
                          )}>
                            {filters.deliveryTimes.includes(option) && (
                              <Check className="w-3 h-3 text-primary-foreground" />
                            )}
                          </div>
                          <span className="text-foreground">{option}</span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Popularity - Radio */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'popularity' ? null : 'popularity')}
                className={cn(
                  'filter-btn',
                  openDropdown === 'popularity' && 'active'
                )}
              >
                <span className="whitespace-nowrap">{getPopularityLabel()}</span>
                <ChevronDown className={cn('w-4 h-4 transition-transform', openDropdown === 'popularity' && 'rotate-180')} />
              </button>

              <AnimatePresence>
                {openDropdown === 'popularity' && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-1 w-[200px] bg-card border border-border rounded-lg shadow-lg z-50 py-2 overflow-hidden"
                    >
                      {popularityOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleSortChange(option.value)}
                          className="w-full px-3 py-2.5 text-left text-sm hover:bg-muted transition-colors flex items-center justify-between"
                        >
                          <span className="text-foreground">{option.label}</span>
                          {filters.sortBy === option.value && (
                            <Check className="w-4 h-4 text-primary" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
