// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/FilterBar.tsx
// ─────────────────────────────────────────────

'use client';

import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { FilterState, AdPlatform, PricingModel } from '@/types/ads';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  activeCategory: string;
}

const PRICING_MODELS: PricingModel[] = ['CPC', 'CPM', 'CPI', 'CPA', 'CPE', 'CPV', 'Fixed'];
const DURATION_OPTIONS = [7, 14, 30];
const REGION_OPTIONS = ['India', 'Global', 'Metro', 'Tier-1', 'Tier-2'];

export function FilterBar({ filters, onFilterChange, activeCategory }: FilterBarProps) {
  const platformOptions: AdPlatform[] =
    activeCategory === 'search' ? ['Google', 'Apple'] :
    activeCategory === 'social' ? ['Meta', 'YouTube'] :
    ['Display', 'Email', 'WhatsApp', 'Mobile'];

  const removeFilter = (type: keyof FilterState, value: unknown) => {
    const current = filters[type] as unknown[];
    onFilterChange({ ...filters, [type]: current.filter(v => v !== value) });
  };

  const toggleArrayFilter = <T,>(key: keyof FilterState, value: T) => {
    const current = filters[key] as T[];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [key]: updated });
  };

  const clearAllFilters = () => {
    onFilterChange({ platform: [], adType: [], pricingModel: [], duration: [], region: [], budgetRange: [1000, 1000000], sort: 'popularity', search: '' });
  };

  const hasActiveFilters =
    filters.platform.length > 0 || filters.pricingModel.length > 0 ||
    filters.duration.length > 0 || filters.region.length > 0 || filters.search !== '';

  const activeCount = filters.platform.length + filters.pricingModel.length + filters.duration.length + filters.region.length + (filters.search ? 1 : 0);

  return (
    <div className="bg-white dark:bg-card border-b border-gray-200 dark:border-border sticky top-0 z-10">
      <div className="px-6 py-3">
        <div className="flex items-center gap-3 mb-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <Input
              placeholder="Search by keyword or platform name..."
              value={filters.search}
              onChange={e => onFilterChange({ ...filters, search: e.target.value })}
              className="pl-9 h-9 text-sm"
            />
          </div>

          {/* Sort */}
          <Select value={filters.sort} onValueChange={v => onFilterChange({ ...filters, sort: v })}>
            <SelectTrigger className="w-44 h-9 text-sm">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popularity">Popularity</SelectItem>
              <SelectItem value="roi">Best ROI</SelectItem>
              <SelectItem value="cost-low">Cost (Low to High)</SelectItem>
              <SelectItem value="cost-high">Cost (High to Low)</SelectItem>
            </SelectContent>
          </Select>

          {/* Advanced Filters Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5 h-9 relative">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
                {activeCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#6B2FE0] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {activeCount}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="space-y-4">
                {/* Platform */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Platform</label>
                  <div className="flex flex-wrap gap-1.5">
                    {platformOptions.map(p => (
                      <Badge
                        key={p}
                        variant={filters.platform.includes(p) ? 'default' : 'outline'}
                        className={`cursor-pointer text-xs h-6 transition-all ${filters.platform.includes(p) ? 'bg-[#6B2FE0] hover:bg-[#6B2FE0]/90 border-[#6B2FE0]' : 'hover:border-[#6B2FE0] hover:text-[#6B2FE0]'}`}
                        onClick={() => toggleArrayFilter('platform', p)}
                      >
                        {p}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Pricing Model */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Pricing Model</label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRICING_MODELS.map(m => (
                      <Badge
                        key={m}
                        variant={filters.pricingModel.includes(m) ? 'default' : 'outline'}
                        className={`cursor-pointer text-xs h-6 transition-all ${filters.pricingModel.includes(m) ? 'bg-[#6B2FE0] hover:bg-[#6B2FE0]/90 border-[#6B2FE0]' : 'hover:border-[#6B2FE0] hover:text-[#6B2FE0]'}`}
                        onClick={() => toggleArrayFilter('pricingModel', m)}
                      >
                        {m}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Duration */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Duration</label>
                  <div className="flex gap-1.5">
                    {DURATION_OPTIONS.map(d => (
                      <Badge
                        key={d}
                        variant={filters.duration.includes(d) ? 'default' : 'outline'}
                        className={`cursor-pointer text-xs h-6 transition-all ${filters.duration.includes(d) ? 'bg-[#6B2FE0] hover:bg-[#6B2FE0]/90 border-[#6B2FE0]' : 'hover:border-[#6B2FE0] hover:text-[#6B2FE0]'}`}
                        onClick={() => toggleArrayFilter('duration', d)}
                      >
                        {d} Days
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Region */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Region</label>
                  <div className="flex flex-wrap gap-1.5">
                    {REGION_OPTIONS.map(r => (
                      <Badge
                        key={r}
                        variant={filters.region.includes(r) ? 'default' : 'outline'}
                        className={`cursor-pointer text-xs h-6 transition-all ${filters.region.includes(r) ? 'bg-[#6B2FE0] hover:bg-[#6B2FE0]/90 border-[#6B2FE0]' : 'hover:border-[#6B2FE0] hover:text-[#6B2FE0]'}`}
                        onClick={() => toggleArrayFilter('region', r)}
                      >
                        {r}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Budget Range */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                    Budget: ₹{filters.budgetRange[0].toLocaleString()} – ₹{filters.budgetRange[1].toLocaleString()}
                  </label>
                  <Slider
                    min={1000} max={1000000} step={1000}
                    value={filters.budgetRange}
                    onValueChange={v => onFilterChange({ ...filters, budgetRange: v as [number, number] })}
                    className="[&_[role=slider]]:bg-[#6B2FE0] [&_[role=slider]]:border-[#6B2FE0]"
                  />
                </div>

                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearAllFilters} className="w-full text-xs text-[#d4183d] hover:bg-[#d4183d]/5 hover:text-[#d4183d]">
                    Clear all filters
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Active filter tags */}
        {hasActiveFilters && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-500">Active filters:</span>
            {filters.platform.map(v => (
              <Badge key={v} variant="secondary" className="gap-1 text-xs h-5 bg-[#6B2FE0]/10 text-[#6B2FE0] hover:bg-[#6B2FE0]/20">
                {v}<X className="w-2.5 h-2.5 cursor-pointer" onClick={() => removeFilter('platform', v)} />
              </Badge>
            ))}
            {filters.pricingModel.map(v => (
              <Badge key={v} variant="secondary" className="gap-1 text-xs h-5 bg-[#6B2FE0]/10 text-[#6B2FE0] hover:bg-[#6B2FE0]/20">
                {v}<X className="w-2.5 h-2.5 cursor-pointer" onClick={() => removeFilter('pricingModel', v)} />
              </Badge>
            ))}
            {filters.duration.map(v => (
              <Badge key={v} variant="secondary" className="gap-1 text-xs h-5 bg-[#6B2FE0]/10 text-[#6B2FE0] hover:bg-[#6B2FE0]/20">
                {v} Days<X className="w-2.5 h-2.5 cursor-pointer" onClick={() => removeFilter('duration', v)} />
              </Badge>
            ))}
            {filters.region.map(v => (
              <Badge key={v} variant="secondary" className="gap-1 text-xs h-5 bg-[#6B2FE0]/10 text-[#6B2FE0] hover:bg-[#6B2FE0]/20">
                {v}<X className="w-2.5 h-2.5 cursor-pointer" onClick={() => removeFilter('region', v)} />
              </Badge>
            ))}
            {filters.search && (
              <Badge variant="secondary" className="gap-1 text-xs h-5 bg-[#6B2FE0]/10 text-[#6B2FE0] hover:bg-[#6B2FE0]/20">
                &ldquote;{filters.search}&rdquote;<X className="w-2.5 h-2.5 cursor-pointer" onClick={() => onFilterChange({ ...filters, search: '' })} />
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs h-6 text-[#d4183d] hover:text-[#d4183d] hover:bg-[#d4183d]/5">
              Clear All
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
