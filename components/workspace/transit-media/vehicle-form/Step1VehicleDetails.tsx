// components/workspace/transit-media/vehicle-form/Step1VehicleDetails.tsx - FIXED

'use client';

import React, { useState, useEffect } from 'react';
import { Check, Truck, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Image from 'next/image';
import { transitMediaAPI } from '@/lib/api/transitMedia';
import type { TransitMode, City, State } from '@/types/transitMedia';
import { useToast } from '@/hooks/use-toast';

// Import local vehicle images
import autoRickshaw from '@/public/assets/vehicles/auto-rickshaw.jpg';
import tricycle from '@/public/assets/vehicles/tricycle.jpg';
import mobileVan from '@/public/assets/vehicles/mobile-van.jpg';
import cab from '@/public/assets/vehicles/cab.jpg';
import busAc from '@/public/assets/vehicles/bus-ac.jpg';
import busNonAc from '@/public/assets/vehicles/bus-non-ac.jpg';
import metroTrain from '@/public/assets/vehicles/metro-train.jpg';
import centralRail from '@/public/assets/vehicles/central-rail.jpg';
import promotionTable from '@/public/assets/vehicles/promotion-table.jpg';

// Map vehicle codes to local images
const vehicleImageMap: Record<string, any> = {
  auto_rickshaw: autoRickshaw,
  tricycle: tricycle,
  mobile_van: mobileVan,
  cab: cab,
  bus_ac: busAc,
  bus_non_ac: busNonAc,
  metro_train: metroTrain,
  central_rail_express: centralRail,
  promotion_tablo: promotionTable,
};

interface Step1VehicleDetailsProps {
  selectedType: string; // Transit mode ID
  onSelectType: (type: string) => void;
  listingName: string;
  onListingNameChange: (name: string) => void;
  operationalLocation: {
    area: string;
    city: string; // City ID
    state: string; // State ID
  };
  onLocationChange: (location: {
    area: string;
    city: string;
    state: string;
  }) => void;
}

export function Step1VehicleDetails({
  selectedType,
  onSelectType,
  listingName,
  onListingNameChange,
  operationalLocation,
  onLocationChange,
}: Step1VehicleDetailsProps) {
  const { toast } = useToast();
  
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
      
      // Load all data in parallel
      const [transitModesRes, citiesRes, statesRes] = await Promise.all([
        transitMediaAPI.getTransitModes(),
        transitMediaAPI.getCities(),
        transitMediaAPI.getStates(),
      ]);

      // Extract arrays from paginated responses
      setTransitModes(transitModesRes.data.results);
      setCities(citiesRes.data.results);
      setStates(statesRes.data.results);
      
      console.log('✅ Loaded:', {
        transitModes: transitModesRes.data.results.length,
        cities: citiesRes.data.results.length,
        states: statesRes.data.results.length,
      });
    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load vehicle types and locations',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedVehicle = transitModes.find(v => v.id === selectedType);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vehicle types...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Vehicle Type Selection */}
      <div className="form-section">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Truck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Select Vehicle Type
            </h2>
            <p className="text-muted-foreground text-sm">
              Choose the type of transit media vehicle
            </p>
          </div>
        </div>

        {transitModes.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
            <p className="text-muted-foreground">No vehicle types available</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {transitModes.map((vehicle) => {
              const isSelected = selectedType === vehicle.id;
              const vehicleImage = vehicleImageMap[vehicle.code] || autoRickshaw;
              
              return (
                <button
                  key={vehicle.id}
                  onClick={() => onSelectType(vehicle.id)}
                  className={`vehicle-card ${
                    isSelected
                      ? 'vehicle-card-selected'
                      : 'vehicle-card-unselected'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 left-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center z-10">
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </div>
                  )}
                  <div className="aspect-video overflow-hidden relative">
                    <Image
                      src={vehicleImage}
                      alt={vehicle.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-foreground text-center">
                      {vehicle.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Vehicle Details Form */}
      {selectedType && (
        <div className="form-section animate-fade-in">
          <h2 className="text-xl font-semibold text-foreground mb-2">Vehicle Details</h2>
          <p className="text-muted-foreground mb-6">
            <span className="font-medium text-primary">{selectedVehicle?.name}</span> selected.
          </p>

          <div className="space-y-4">
            {/* Listing Name */}
            <div>
              <Label htmlFor="listing-name" className="form-label form-label-required">
                Listing Name / Public Title
              </Label>
              <p className="form-hint">
                This title will appear on the search card and details page (e.g. &quot;Tata Marcopolo AC Bus - Downtown Route&quot;).
              </p>
              <Input
                id="listing-name"
                placeholder="Auto Rickshaw Fleet"
                value={listingName}
                onChange={(e) => onListingNameChange(e.target.value)}
                className="mt-2"
              />
            </div>

            {/* Operational Location */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <Label className="form-label form-label-required">
                  Operational Location
                </Label>
              </div>
              <p className="form-hint mb-2">Specify the primary area where these vehicles operate.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="area" className="text-xs text-muted-foreground">Area/Locality</Label>
                  <Input
                    id="area"
                    value={operationalLocation.area}
                    onChange={(e) =>
                      onLocationChange({
                        ...operationalLocation,
                        area: e.target.value,
                      })
                    }
                    placeholder="Andheri"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="city" className="text-xs text-muted-foreground">City</Label>
                  <Select
                    value={operationalLocation.city}
                    onValueChange={(value) =>
                      onLocationChange({
                        ...operationalLocation,
                        city: value,
                      })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.length === 0 ? (
                        <SelectItem value="no-cities" disabled>
                          No cities available
                        </SelectItem>
                      ) : (
                        cities.map((city) => (
                          <SelectItem key={city.id} value={city.id}>
                            {city.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="state" className="text-xs text-muted-foreground">State</Label>
                  <Select
                    value={operationalLocation.state}
                    onValueChange={(value) =>
                      onLocationChange({
                        ...operationalLocation,
                        state: value,
                      })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {states.length === 0 ? (
                        <SelectItem value="no-states" disabled>
                          No states available
                        </SelectItem>
                      ) : (
                        states.map((state) => (
                          <SelectItem key={state.id} value={state.id}>
                            {state.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}