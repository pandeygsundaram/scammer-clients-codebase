// components/workspace/hoarding/HoardingAgencyDetails.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { Building2, MapPin, Percent, DollarSign, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { hoardingAPI } from '@/lib/api/hoarding';
import type { HoardingAgencyDetailsData, City, State } from '@/types/hoarding';

interface HoardingAgencyDetailsProps {
  onSave?: (data: HoardingAgencyDetailsData) => void;
  onUpdate?: (data: HoardingAgencyDetailsData) => void;
  initialData?: Partial<HoardingAgencyDetailsData>;
  isInitialSetup?: boolean;
}

export function HoardingAgencyDetails({
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false,
}: HoardingAgencyDetailsProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);
  const [isStatesLoading, setIsStatesLoading] = useState(false);

  // Form data
  const [agencyName, setAgencyName] = useState(initialData?.agencyName || '');
  const [gstRate, setGstRate] = useState(initialData?.gstRate || 18);
  const [logo, setLogo] = useState(initialData?.logo || '');
  const [portfolioValue, setPortfolioValue] = useState(initialData?.portfolioValue || '');
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [selectedCities, setSelectedCities] = useState<City[]>(initialData?.cities || []);
  const [selectedStates, setSelectedStates] = useState<State[]>(initialData?.states || []);

  // Options
  const [cityOptions, setCityOptions] = useState<City[]>([]);
  const [stateOptions, setStateOptions] = useState<State[]>([]);

  // Load cities
  useEffect(() => {
    loadCities();
  }, []);

  // Load states
  useEffect(() => {
    loadStates();
  }, []);

  // Update parent on any change (for edit mode)
  useEffect(() => {
    if (!isInitialSetup && onUpdate) {
      onUpdate({
        agencyName,
        gstRate,
        logo,
        portfolioValue,
        isActive,
        cities: selectedCities,
        states: selectedStates,
      });
    }
  }, [agencyName, gstRate, logo, portfolioValue, isActive, selectedCities, selectedStates, onUpdate, isInitialSetup]);

  const loadCities = async () => {
    try {
      setIsCitiesLoading(true);
      const cities = await hoardingAPI.getCities();
      setCityOptions(cities);
    } catch (error) {
      console.error('Failed to load cities:', error);
      toast({
        title: 'Error',
        description: 'Failed to load cities',
        variant: 'destructive',
      });
    } finally {
      setIsCitiesLoading(false);
    }
  };

  const loadStates = async () => {
    try {
      setIsStatesLoading(true);
      const states = await hoardingAPI.getStates();
      setStateOptions(states);
    } catch (error) {
      console.error('Failed to load states:', error);
      toast({
        title: 'Error',
        description: 'Failed to load states',
        variant: 'destructive',
      });
    } finally {
      setIsStatesLoading(false);
    }
  };

  const handleCityToggle = (city: City) => {
    setSelectedCities(prev =>
      prev.find(c => c.id === city.id)
        ? prev.filter(c => c.id !== city.id)
        : [...prev, city]
    );
  };

  const handleStateToggle = (state: State) => {
    setSelectedStates(prev =>
      prev.find(s => s.id === state.id)
        ? prev.filter(s => s.id !== state.id)
        : [...prev, state]
    );
  };

  const handleSave = () => {
    // Validation
    if (!agencyName.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Agency name is required',
        variant: 'destructive',
      });
      return;
    }

    if (gstRate < 0 || gstRate > 100) {
      toast({
        title: 'Validation Error',
        description: 'GST rate must be between 0 and 100',
        variant: 'destructive',
      });
      return;
    }

    if (selectedCities.length === 0 && selectedStates.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please select at least one city or state',
        variant: 'destructive',
      });
      return;
    }

    const data: HoardingAgencyDetailsData = {
      agencyName,
      gstRate,
      logo,
      portfolioValue,
      isActive,
      cities: selectedCities,
      states: selectedStates,
    };

    if (onSave) {
      onSave(data);
    }
  };

  const handleDiscard = () => {
    // Reset to initial data
    setAgencyName(initialData?.agencyName || '');
    setGstRate(initialData?.gstRate || 18);
    setLogo(initialData?.logo || '');
    setPortfolioValue(initialData?.portfolioValue || '');
    setIsActive(initialData?.isActive ?? true);
    setSelectedCities(initialData?.cities || []);
    setSelectedStates(initialData?.states || []);
  };

  return (
    <div className="space-y-6">
      {/* Agency Name */}
      <div>
        <Label htmlFor="agencyName" className="flex items-center gap-2">
          <Building2 className="w-4 h-4" />
          Agency Name *
        </Label>
        <Input
          id="agencyName"
          value={agencyName}
          onChange={(e) => setAgencyName(e.target.value)}
          placeholder="Enter agency name"
          className="mt-2"
        />
      </div>

      {/* GST Rate */}
      <div>
        <Label htmlFor="gstRate" className="flex items-center gap-2">
          <Percent className="w-4 h-4" />
          GST Rate (%) *
        </Label>
        <Input
          id="gstRate"
          type="number"
          min="0"
          max="100"
          step="0.01"
          value={gstRate}
          onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
          placeholder="18"
          className="mt-2"
        />
        <p className="text-xs text-muted-foreground mt-1">
          This GST rate will be applied to all campaigns
        </p>
      </div>

      {/* Logo URL */}
      <div>
        <Label htmlFor="logo" className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4" />
          Agency Logo URL
        </Label>
        <Input
          id="logo"
          value={logo}
          onChange={(e) => setLogo(e.target.value)}
          placeholder="https://example.com/logo.jpg"
          className="mt-2"
        />
      </div>

      {/* Portfolio Value */}
      <div>
        <Label htmlFor="portfolioValue" className="flex items-center gap-2">
          <DollarSign className="w-4 h-4" />
          Portfolio Value
        </Label>
        <Input
          id="portfolioValue"
          value={portfolioValue}
          onChange={(e) => setPortfolioValue(e.target.value)}
          placeholder="e.g., 12M, 5B"
          className="mt-2"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Enter your total portfolio value (e.g., 12M for 12 million)
        </p>
      </div>

      {/* Coverage Cities */}
      <div>
        <Label className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          Coverage Cities
        </Label>
        {isCitiesLoading ? (
          <div className="text-sm text-muted-foreground mt-2">Loading cities...</div>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2 max-h-48 overflow-y-auto border border-border rounded-lg p-3">
            {cityOptions.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => handleCityToggle(city)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  selectedCities.find(c => c.id === city.id)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          Selected: {selectedCities.map(c => c.name).join(', ') || 'None'}
        </p>
      </div>

      {/* Coverage States */}
      <div>
        <Label className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          Coverage States
        </Label>
        {isStatesLoading ? (
          <div className="text-sm text-muted-foreground mt-2">Loading states...</div>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2 max-h-48 overflow-y-auto border border-border rounded-lg p-3">
            {stateOptions.map((state) => (
              <button
                key={state.id}
                type="button"
                onClick={() => handleStateToggle(state)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  selectedStates.find(s => s.id === state.id)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {state.name}
              </button>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          Selected: {selectedStates.map(s => s.name).join(', ') || 'None'}
        </p>
      </div>

      {/* Active Status */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="isActive"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-4 h-4"
        />
        <Label htmlFor="isActive" className="cursor-pointer">
          Agency is active and accepting campaigns
        </Label>
      </div>

      {/* Actions (only show in initial setup) */}
      {isInitialSetup && (
        <div className="flex gap-3 pt-4">
          <Button
            onClick={handleSave}
            disabled={isLoading}
            className="flex-1"
          >
            {isLoading ? 'Saving...' : 'Save & Continue'}
          </Button>
          <Button
            onClick={handleDiscard}
            variant="outline"
            disabled={isLoading}
          >
            Discard Changes
          </Button>
        </div>
      )}
    </div>
  );
}
