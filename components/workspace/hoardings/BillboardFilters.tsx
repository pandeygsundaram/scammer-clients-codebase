

import { Search, Grid3X3, List, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface BillboardFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  cityFilter: string;
  onCityFilterChange: (city: string) => void;
  formatFilter: string;
  onFormatFilterChange: (format: string) => void;
  typeFilter: string;
  onTypeFilterChange: (type: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

function FilterSelect({ 
  value, 
  onChange, 
  options, 
  placeholder 
}: { 
  value: string; 
  onChange: (val: string) => void; 
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-card border border-border rounded-lg px-4 py-2 pr-10 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer min-w-[130px]"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
    </div>
  );
}

export function BillboardFilters({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  statusFilter,
  onStatusFilterChange,
  cityFilter,
  onCityFilterChange,
  formatFilter,
  onFormatFilterChange,
  typeFilter,
  onTypeFilterChange,
  sortBy,
  onSortChange,
}: BillboardFiltersProps) {
  const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'booked', label: 'Booked' },
    { value: 'maintenance', label: 'Maintenance' },
  ];

  const cityOptions = [
    { value: 'bangalore', label: 'Bangalore' },
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'delhi', label: 'Delhi' },
    { value: 'chennai', label: 'Chennai' },
  ];

  const formatOptions = [
    { value: 'hoarding', label: 'Hoarding' },
    { value: 'led', label: 'LED' },
    { value: 'unipole', label: 'Unipole' },
  ];

  const typeOptions = [
    { value: 'front-lit', label: 'Front LIT' },
    { value: 'back-lit', label: 'Back LIT' },
    { value: 'non-lit', label: 'Non-LIT' },
    { value: 'led', label: 'LED' },
  ];

  const sortOptions = [
    { value: 'recent', label: 'Recently' },
    { value: 'price-low', label: 'Price: Low' },
    { value: 'price-high', label: 'Price: High' },
    { value: 'name', label: 'Name' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-card border border-border rounded-lg p-4"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search inventory..."
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-card"
          />
        </div>

        {/* Filters */}
        <FilterSelect
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={statusOptions}
          placeholder="All Status"
        />
        <FilterSelect
          value={cityFilter}
          onChange={onCityFilterChange}
          options={cityOptions}
          placeholder="All Cities"
        />
        <FilterSelect
          value={formatFilter}
          onChange={onFormatFilterChange}
          options={formatOptions}
          placeholder="All Formats"
        />
        <FilterSelect
          value={typeFilter}
          onChange={onTypeFilterChange}
          options={typeOptions}
          placeholder="All Types"
        />

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort:</span>
          <FilterSelect
            value={sortBy}
            onChange={onSortChange}
            options={sortOptions}
            placeholder="Recently"
          />
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center border border-border rounded-lg overflow-hidden">
          <button
            onClick={() => onViewModeChange('grid')}
            className={cn(
              "p-2 transition-colors",
              viewMode === 'grid' 
                ? "bg-primary text-primary-foreground" 
                : "bg-card text-muted-foreground hover:bg-secondary"
            )}
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={cn(
              "p-2 transition-colors",
              viewMode === 'list' 
                ? "bg-primary text-primary-foreground" 
                : "bg-card text-muted-foreground hover:bg-secondary"
            )}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
