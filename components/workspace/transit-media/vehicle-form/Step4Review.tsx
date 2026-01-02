'use client';

import React from 'react';
import { Truck, MapPin, CheckCircle2 } from 'lucide-react';
import { VehicleFormData, vehicleTypes } from '../vehicleData';
import { Checkbox } from '@/components/ui/checkbox';

interface Step4ReviewProps {
  formData: VehicleFormData;
  confirmed: boolean;
  onConfirmChange: (confirmed: boolean) => void;
}

export function Step4Review({
  formData,
  confirmed,
  onConfirmChange,
}: Step4ReviewProps) {
  const selectedVehicle = vehicleTypes.find(
    (v) => v.id === formData.vehicleType
  );
  const location = `${formData.operationalLocation.area}, ${formData.operationalLocation.city}`;

  return (
    <div className="form-section animate-fade-in">
      <h2 className="text-xl font-semibold text-foreground mb-2">
        Review & Publish
      </h2>
      <p className="text-muted-foreground mb-6">
        Review your vehicle configuration before publishing.
      </p>

      {/* Vehicle Summary Card */}
      <div className="border border-border rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-muted rounded-xl flex items-center justify-center">
              <Truck className="w-7 h-7 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                {formData.listingName || 'Untitled Fleet'}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="badge-type">
                  {selectedVehicle?.name || 'Vehicle'}
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {location}
                </span>
              </div>
            </div>
          </div>
          <span className="text-sm font-medium text-success bg-success-muted px-3 py-1 rounded-full">
            Ready to Publish
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ad Formats & Inventory */}
          <div>
            <h4 className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
              <MapPin className="w-4 h-4" />
              Ad Formats & Inventory
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">
                  Total Formats Configured
                </span>
                <span className="font-semibold text-foreground">
                  {formData.adFormats.length}
                </span>
              </div>
              {formData.adFormats.length > 0 && (
                <div>
                  <p className="text-xs uppercase text-muted-foreground mb-2">
                    Active Formats
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {formData.adFormats.map((format) => (
                      <span key={format.id} className="badge-type">
                        {format.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Route & Operations */}
          <div>
            <h4 className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
              <Truck className="w-4 h-4" />
              Route & Operations
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Schedule Mode</span>
                <span className="font-semibold text-foreground">
                  Standard Daily
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Coverage Type</span>
                <span className="font-semibold text-foreground">
                  Point-to-Point
                </span>
              </div>
            </div>

            {formData.routes.length > 0 && (
              <div className="mt-4 p-3 bg-success-muted rounded-lg">
                <p className="text-sm text-success flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Route map and stops configured successfully
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Checkbox */}
      <div className="border border-border rounded-xl p-4 bg-muted/30">
        <label className="flex items-center gap-3 cursor-pointer">
          <Checkbox
            checked={confirmed}
            onCheckedChange={(checked) => onConfirmChange(checked as boolean)}
            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
          <span className="text-sm text-foreground">
            I confirm the vehicle details are accurate and authorize this
            listing.
          </span>
        </label>
      </div>
    </div>
  );
}