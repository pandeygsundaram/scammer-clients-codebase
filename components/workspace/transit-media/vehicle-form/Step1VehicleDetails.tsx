'use client';

import React from 'react';
import { Check, Truck, MapPin } from 'lucide-react';
import { vehicleTypes } from '../vehicleData';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';

interface Step1VehicleDetailsProps {
  selectedType: string;
  onSelectType: (type: string) => void;
  listingName: string;
  onListingNameChange: (name: string) => void;
  operationalLocation: {
    area: string;
    city: string;
    state: string;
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
  const selectedVehicle = vehicleTypes.find(v => v.id === selectedType);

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

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {vehicleTypes.map((vehicle) => {
            const isSelected = selectedType === vehicle.id;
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
                    src={vehicle.image}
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
      </div>

      {/* Vehicle Details Form - Show selected vehicle name */}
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
                This title will appear on the search card and details page (e.g. &qoute;Tata Marcopolo AC Bus - Downtown Route&qoute;).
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
                  <Input
                    id="city"
                    value={operationalLocation.city}
                    onChange={(e) =>
                      onLocationChange({
                        ...operationalLocation,
                        city: e.target.value,
                      })
                    }
                    placeholder="Mumbai"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="state" className="text-xs text-muted-foreground">State</Label>
                  <Input
                    id="state"
                    value={operationalLocation.state}
                    onChange={(e) =>
                      onLocationChange({
                        ...operationalLocation,
                        state: e.target.value,
                      })
                    }
                    placeholder="Maharashtra"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}  