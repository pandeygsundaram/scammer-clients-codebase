// components/workspace/transit-media/vehicle-form/Step4Review.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { Truck, MapPin, CheckCircle2, Loader2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { transitMediaAPI } from '@/lib/api/transitMedia';
import type { TransitPreview } from '@/types/transitMedia';
import type { CreateAdFormatPayload, CreateRoutePayload, CreateSchedulePayload } from '@/types/transitMedia';

interface Step4ReviewProps {
  formData: {
    vehicleType: string;
    listingName: string;
    operationalLocation: {
      area: string;
      city: string;
      state: string;
    };
    adFormats: CreateAdFormatPayload[];
    routes: CreateRoutePayload[];
    operatingSchedule: CreateSchedulePayload;
    managementId?: string;
  };
  confirmed: boolean;
  onConfirmChange: (confirmed: boolean) => void;
}

export function Step4Review({
  formData,
  confirmed,
  onConfirmChange,
}: Step4ReviewProps) {
  const [preview, setPreview] = useState<TransitPreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (formData.managementId) {
      loadPreview();
    }
  }, [formData.managementId]);

  const loadPreview = async () => {
    if (!formData.managementId) return;

    try {
      setIsLoading(true);
      const response = await transitMediaAPI.getPreview(formData.managementId);
      setPreview(response.data);
    } catch (error) {
      console.error('Failed to load preview:', error);
      // Use fallback data from formData
      setPreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading preview...</p>
        </div>
      </div>
    );
  }

  const vehicleData = preview?.vehicle || {
    name: formData.listingName,
    area: formData.operationalLocation.area,
    city: { name: 'Selected City' },
    state: { name: 'Selected State' },
  };

  const location = `${vehicleData.area}, ${vehicleData.city?.name || 'City'}, ${vehicleData.state?.name || 'State'}`;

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
                  {preview?.vehicle.transit_mode?.name || 'Vehicle'}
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
                <span className="text-muted-foreground">Total Formats Configured</span>
                <span className="font-semibold text-foreground">
                  {preview?.ad_formats?.length || formData.adFormats.length}
                </span>
              </div>
              
              {(preview?.ad_formats || formData.adFormats).length > 0 && (
                <div>
                  <p className="text-xs uppercase text-muted-foreground mb-2">Active Formats</p>
                  <div className="flex flex-wrap gap-2">
                    {(preview?.ad_formats || formData.adFormats).map((format, index) => (
                      <span key={index} className="badge-type">
                        {format.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Pricing Summary */}
              {(preview?.ad_formats || formData.adFormats).length > 0 && (
                <div className="pt-2">
                  <p className="text-xs uppercase text-muted-foreground mb-2">Pricing Range</p>
                  {(() => {
                    const formats = preview?.ad_formats || formData.adFormats;
                    const rates = formats.map(f => f.daily_rate);
                    const minRate = Math.min(...rates);
                    const maxRate = Math.max(...rates);
                    
                    return (
                      <p className="text-foreground font-medium">
                        ₹{minRate} - ₹{maxRate} per day
                      </p>
                    );
                  })()}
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
                <span className="text-muted-foreground">Total Routes</span>
                <span className="font-semibold text-foreground">
                  {preview?.routes?.length || formData.routes.length}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Schedule Mode</span>
                <span className="font-semibold text-foreground">
                  {preview?.schedule?.operating_days || formData.operatingSchedule.operating_days}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Operating Hours</span>
                <span className="font-semibold text-foreground">
                  {preview?.schedule?.start_time || formData.operatingSchedule.start_time} - {preview?.schedule?.end_time || formData.operatingSchedule.end_time}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Daily Trips</span>
                <span className="font-semibold text-foreground">
                  ~{preview?.schedule?.daily_trips || formData.operatingSchedule.daily_trips} trips
                </span>
              </div>
            </div>

            {(preview?.routes || formData.routes).length > 0 && (
              <div className="mt-4 p-3 bg-success-muted rounded-lg">
                <p className="text-sm text-success flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Route configuration completed successfully
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Routes List */}
        {(preview?.routes || formData.routes).length > 0 && (
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-3">Configured Routes</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(preview?.routes || formData.routes).map((route, index) => (
                <div key={index} className="p-3 bg-muted/50 rounded-lg">
                  <p className="font-medium text-foreground text-sm">{route.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {route.type.replace('-', ' ')} • {route.distance} • {route.stops} stops
                  </p>
                  {route.locations && route.locations.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Via: {route.locations.slice(0, 3).join(', ')}
                      {route.locations.length > 3 && ` +${route.locations.length - 3} more`}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary Statistics */}
        {preview?.summary && (
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-3">Campaign Potential</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-primary/5 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary">{preview.summary.total_formats}</p>
                <p className="text-xs text-muted-foreground mt-1">Ad Formats</p>
              </div>
              <div className="p-3 bg-primary/5 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary">{preview.summary.total_routes}</p>
                <p className="text-xs text-muted-foreground mt-1">Active Routes</p>
              </div>
              <div className="p-3 bg-primary/5 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary">{preview.summary.estimated_reach || 'N/A'}</p>
                <p className="text-xs text-muted-foreground mt-1">Est. Daily Reach</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Checkbox */}
      <div className="border border-border rounded-xl p-4 bg-muted/30">
        <label className="flex items-start gap-3 cursor-pointer">
          <Checkbox
            checked={confirmed}
            onCheckedChange={(checked) => onConfirmChange(checked as boolean)}
            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary mt-0.5"
          />
          <div>
            <span className="text-sm text-foreground font-medium block">
              I confirm the vehicle details are accurate and authorize this listing.
            </span>
            <span className="text-xs text-muted-foreground mt-1 block">
              By publishing, you agree that all information provided is correct and the vehicle will be available for booking.
            </span>
          </div>
        </label>
      </div>

      {/* Publishing Note */}
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex gap-3">
          <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-blue-900 font-medium">Ready to Publish</p>
            <p className="text-blue-700 mt-1">
              Once published, your vehicle will be visible to advertisers and available for campaign bookings. 
              You can edit or unpublish it anytime from your inventory.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}