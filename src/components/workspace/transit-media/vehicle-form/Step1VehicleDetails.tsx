// components/workspace/transit-media/vehicle-form/Step1VehicleDetails.tsx - UPDATE

'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, Truck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { transitMediaAPI } from '@/lib/api/transitMedia';
import type { TransitMode, City, State } from '@/types/transitMedia';

interface Step1VehicleDetailsProps {
  selectedType: string;
  onSelectType: (id: string, code: string) => void; // UPDATED: Now passes code too
  listingName: string;
  onListingNameChange: (name: string) => void;
  operationalLocation: {
    area: string;
    city: string;
    state: string;
  };
  onLocationChange: (location: { area: string; city: string; state: string }) => void;
}

export function Step1VehicleDetails({
  selectedType,
  onSelectType,
  listingName,
  onListingNameChange,
  operationalLocation,
  onLocationChange,
}: Step1VehicleDetailsProps) {
  const [transitModes, setTransitModes] = useState<TransitMode[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [modesRes, citiesRes, statesRes] = await Promise.all([
        transitMediaAPI.getTransitModes(),
        transitMediaAPI.getCities(),
        transitMediaAPI.getStates(),
      ]);

      setTransitModes(modesRes.data.results);
      setCities(citiesRes.data.results);
      setStates(statesRes.data.results);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVehicleTypeChange = (value: string) => {
    const selectedMode = transitModes.find(m => m.id === value);
    if (selectedMode) {
      onSelectType(selectedMode.id, selectedMode.code); // Pass both ID and code
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading vehicle types...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Vehicle Type Selection */}
      <div className="form-section">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Truck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Select Vehicle Type</h2>
            <p className="text-sm text-muted-foreground">Choose the type of transit media</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {transitModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => handleVehicleTypeChange(mode.id)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                selectedType === mode.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-3">
                {mode.image ? (
                  <img src={mode.image} alt={mode.name} className="w-12 h-12 object-cover rounded" />
                ) : (
                  <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                    <Truck className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">{mode.name}</h3>
                  <p className="text-xs text-muted-foreground">{mode.code}</p>
                </div>
                {selectedType === mode.id && (
                  <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Listing Details */}
      <div className="form-section">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Vehicle Details</h2>
            <p className="text-sm text-muted-foreground">Provide basic information</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Listing Name */}
          <div>
            <Label htmlFor="listing-name">Listing Name *</Label>
            <Input
              id="listing-name"
              placeholder="e.g. Mumbai Auto Fleet - Premium Backlit"
              value={listingName}
              onChange={(e) => onListingNameChange(e.target.value)}
              className="mt-2"
            />
          </div>

          {/* Operational Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="area">Operational Area *</Label>
              <Input
                id="area"
                placeholder="e.g. Andheri, Bandra"
                value={operationalLocation.area}
                onChange={(e) =>
                  onLocationChange({ ...operationalLocation, area: e.target.value })
                }
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="city">City *</Label>
              <Select
                value={operationalLocation.city}
                onValueChange={(value) =>
                  onLocationChange({ ...operationalLocation, city: value })
                }
              >
                <SelectTrigger id="city" className="mt-2">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((city) => (
                    <SelectItem key={city.id} value={city.id}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="state">State *</Label>
              <Select
                value={operationalLocation.state}
                onValueChange={(value) =>
                  onLocationChange({ ...operationalLocation, state: value })
                }
              >
                <SelectTrigger id="state" className="mt-2">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {states.map((state) => (
                    <SelectItem key={state.id} value={state.id}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>  
    </div>
  );
}
