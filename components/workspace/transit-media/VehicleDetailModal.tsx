// components/workspace/transit-media/VehicleDetailModal.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { X, MapPin, Calendar, MessageSquare, Loader2 } from 'lucide-react';
import { Vehicle } from './VehicleInventory';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { transitMediaAPI } from '@/lib/api/transitMedia';
import type { TransitAdFormat, TransitRoute, OperatingSchedule } from '@/types/transitMedia';

interface VehicleDetailModalProps {
  vehicle: Vehicle;
  onClose: () => void;
}

export function VehicleDetailModal({
  vehicle,
  onClose,
}: VehicleDetailModalProps) {
  const [adFormats, setAdFormats] = useState<TransitAdFormat[]>([]);
  const [routes, setRoutes] = useState<TransitRoute[]>([]);
  const [schedule, setSchedule] = useState<OperatingSchedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVehicleDetails();
  }, [vehicle.id]);

  const loadVehicleDetails = async () => {
    try {
      setIsLoading(true);
      
      // Load all details in parallel
      const [adFormatsRes, routesRes] = await Promise.all([
        transitMediaAPI.getAdFormats(vehicle.id).catch(() => ({ data: [] })),
        transitMediaAPI.getRoutes(vehicle.id).catch(() => ({ data: [] })),
      ]);

      // Try to load schedule
      let scheduleRes;
      try {
        scheduleRes = await transitMediaAPI.getSchedule(vehicle.id);
      } catch {
        scheduleRes = null;
      }

      setAdFormats(adFormatsRes.data);
      setRoutes(routesRes.data);
      setSchedule(scheduleRes?.data || null);
    } catch (error) {
      console.error('Failed to load vehicle details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg h-full bg-card shadow-xl animate-slide-in-right overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-card z-10 p-6 border-b border-border">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">{vehicle.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="badge-type">{vehicle.type}</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {vehicle.location}, {vehicle.city}, {vehicle.state}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <ScrollArea className="h-[calc(100vh-100px)]">
          <div className="p-6 space-y-6">
            {/* Vehicle Image */}
            <div className="relative rounded-xl overflow-hidden bg-muted">
              {vehicle.image && vehicle.image !== '/placeholder-vehicle.png' ? (
                <img
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-full aspect-video object-cover"
                />
              ) : (
                <div className="w-full aspect-video flex items-center justify-center">
                  <MapPin className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
              <div className="absolute bottom-4 left-4">
                <span className="badge-type bg-card/90 backdrop-blur-sm">
                  {vehicle.type}
                </span>
              </div>
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">Status</p>
                <p className="text-foreground font-medium flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${vehicle.isActive ? 'bg-success' : 'bg-muted-foreground'}`} />
                  {vehicle.isActive ? 'Published' : 'Draft'}
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">Vehicle ID</p>
                <p className="text-primary font-medium text-xs">{vehicle.id.slice(0, 8)}...</p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">Added On</p>
                <p className="text-foreground font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {vehicle.createdAt}
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">Media Rate</p>
                <p className="text-foreground font-medium">{vehicle.mediaRate}</p>
              </div>
            </div>

            {/* Operating Location */}
            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <p className="text-xs uppercase text-muted-foreground">Operating Location</p>
              </div>
              <p className="text-foreground font-medium">
                {vehicle.location}, {vehicle.city}, {vehicle.state}
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {/* Ad Formats */}
                {adFormats.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
                      <span className="text-primary">≋</span>
                      AD FORMATS ({adFormats.length})
                    </h3>

                    <div className="space-y-4">
                      {adFormats.map((format, index) => (
                        <div
                          key={format.id}
                          className="border border-border rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <Switch defaultChecked={format.is_active} className="scale-90" />
                              <span className="w-6 h-6 bg-muted rounded-full flex items-center justify-center text-xs font-medium text-muted-foreground">
                                {index + 1}
                              </span>
                              <span className="font-medium text-foreground">{format.name}</span>
                            </div>
                          </div>

                          {format.description && (
                            <p className="text-sm text-muted-foreground mb-3">{format.description}</p>
                          )}

                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-xs uppercase text-muted-foreground mb-1">Display Area</p>
                              <p className="text-foreground">{format.display_area}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase text-muted-foreground mb-1">Total Area</p>
                              <p className="text-primary font-medium">{format.total_area} sq ft</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase text-muted-foreground mb-1">Lighting</p>
                              <p className="text-foreground">{format.lighting}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4 text-sm mt-3">
                            <div>
                              <p className="text-xs uppercase text-muted-foreground mb-1">Daily Rate</p>
                              <p className="text-foreground font-medium">₹{format.daily_rate}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase text-muted-foreground mb-1">Min Vehicles</p>
                              <p className="text-foreground">{format.min_vehicles}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase text-muted-foreground mb-1">Min Days</p>
                              <p className="text-foreground">{format.min_days}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Routes */}
                {routes.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
                      <span className="text-primary">⟿</span>
                      ROUTES ({routes.length})
                    </h3>

                    <div className="space-y-3">
                      {routes.map((route) => (
                        <div key={route.id} className="p-4 border border-border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-foreground">{route.name}</h4>
                            <span className="badge-type text-xs">{route.type.replace('-', ' ')}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{route.distance}</span>
                            <span>•</span>
                            <span>{route.stops} stops</span>
                          </div>
                          {route.locations && route.locations.length > 0 && (
                            <p className="text-sm text-muted-foreground mt-2">
                              Via: {route.locations.join(' → ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Operating Schedule */}
                {schedule && (
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
                      <span className="text-primary">◷</span>
                      OPERATING SCHEDULE
                    </h3>

                    <div className="p-4 border border-border rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Operating Hours</span>
                        <span className="text-foreground font-medium">
                          {schedule.start_time} - {schedule.end_time}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Operating Days</span>
                        <span className="text-foreground font-medium">{schedule.operating_days}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Daily Trips</span>
                        <span className="text-foreground font-medium">~{schedule.daily_trips} trips</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}