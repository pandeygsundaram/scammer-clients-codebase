'use client';

import React from 'react';
import { X, MapPin, Calendar, MessageSquare } from 'lucide-react';
import { Vehicle } from './VehicleInventory';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';

interface VehicleDetailModalProps {
  vehicle: Vehicle;
  onClose: () => void;
}

const adFormats = [
  {
    id: 1,
    name: 'Auto Hood Back panel',
    dimensions: 'x',
    totalArea: 'NaN sq.',
    orientation: 'Portrait',
    material: 'Vinyl',
    illumination: 'Non Illuminated',
    position: 'Variable',
  },
  {
    id: 2,
    name: 'Auto Back Panel stickers',
    dimensions: 'x',
    totalArea: 'NaN sq.',
    orientation: 'Portrait',
    material: 'Vinyl',
    illumination: 'Non Illuminated',
    position: 'Variable',
  },
  {
    id: 3,
    name: 'Auto with Backlit',
    dimensions: 'x',
    totalArea: 'NaN sq.',
    orientation: 'Portrait',
    material: 'Vinyl',
    illumination: 'Non Illuminated',
    position: 'Variable',
  },
];

export function VehicleDetailModal({
  vehicle,
  onClose,
}: VehicleDetailModalProps) {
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
            <div className="relative rounded-xl overflow-hidden">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                className="w-full aspect-video object-cover"
              />
              <div className="absolute bottom-4 left-4">
                <span className="badge-type bg-card/90 backdrop-blur-sm">
                  {vehicle.type}
                </span>
              </div>
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">
                  Status
                </p>
                <p className="text-foreground font-medium flex items-center gap-2">
                  <span className="w-2 h-2 bg-success rounded-full" />
                  Active
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">
                  Inventory ID
                </p>
                <p className="text-primary font-medium">{vehicle.id}</p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">
                  Added On
                </p>
                <p className="text-foreground font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {vehicle.createdAt}
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-xs uppercase text-muted-foreground mb-1">
                  Availability
                </p>
                <p className="text-foreground font-medium flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  N/A
                </p>
              </div>
            </div>

            {/* Operating Location */}
            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <p className="text-xs uppercase text-muted-foreground">
                  Operating Location
                </p>
              </div>
              <p className="text-foreground font-medium">
                {vehicle.location}, {vehicle.city}, {vehicle.state}
              </p>
            </div>

            {/* Ad Formats */}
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
                        <Switch defaultChecked className="scale-90" />
                        <span className="w-6 h-6 bg-muted rounded-full flex items-center justify-center text-xs font-medium text-muted-foreground">
                          {index + 1}
                        </span>
                        <span className="font-medium text-foreground">
                          {format.name}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-1">
                          Dimensions
                        </p>
                        <p className="text-foreground">{format.dimensions}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-1">
                          Total Area
                        </p>
                        <p className="text-primary font-medium">
                          {format.totalArea}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-1">
                          Orientation
                        </p>
                        <p className="text-foreground">{format.orientation}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm mt-3">
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-1">
                          Material
                        </p>
                        <p className="text-foreground flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-success rounded-full" />
                          {format.material}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-1">
                          Illumination
                        </p>
                        <p className="text-foreground flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full" />
                          {format.illumination}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-1">
                          Position
                        </p>
                        <span className="badge-type text-xs">
                          {format.position}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}