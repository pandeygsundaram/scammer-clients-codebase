// components/workspace/transit-media/vehicle-form/Step3RouteDetails.tsx

'use client';

import React, { useState } from 'react';
import {
  Navigation,
  Clock,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { CreateRoutePayload, CreateSchedulePayload } from '@/types/transitMedia';

interface Step3RouteDetailsProps {
  routes: CreateRoutePayload[];
  onAddRoute: (route: CreateRoutePayload) => void;
  onRemoveRoute: (index: number) => void;
  operatingSchedule: CreateSchedulePayload;
  onScheduleChange: (schedule: CreateSchedulePayload) => void;
}

export function Step3RouteDetails({
  routes,
  onAddRoute,
  onRemoveRoute,
  operatingSchedule,
  onScheduleChange,
}: Step3RouteDetailsProps) {
  const { toast } = useToast();
  const [showAddRoute, setShowAddRoute] = useState(false);
  const [newRoute, setNewRoute] = useState<CreateRoutePayload>({
    name: '',
    type: 'point-to-point',
    distance: '',
    stops: 0,
    locations: [],
    is_active: true,
  });
  const [locationInput, setLocationInput] = useState('');

  const handleAddLocation = () => {
    if (locationInput.trim()) {
      setNewRoute({
        ...newRoute,
        locations: [...newRoute.locations, locationInput.trim()],
      });
      setLocationInput('');
    }
  };

  const handleRemoveLocation = (index: number) => {
    setNewRoute({
      ...newRoute,
      locations: newRoute.locations.filter((_, i) => i !== index),
    });
  };

  const handleSaveRoute = () => {
    if (!newRoute.name.trim()) {
      toast({
        title: 'Route name required',
        description: 'Please enter a route name',
        variant: 'destructive',
      });
      return;
    }

    if (!newRoute.distance.trim()) {
      toast({
        title: 'Distance required',
        description: 'Please enter the route distance',
        variant: 'destructive',
      });
      return;
    }

    if (newRoute.stops === 0) {
      toast({
        title: 'Stops required',
        description: 'Please specify number of stops',
        variant: 'destructive',
      });
      return;
    }

    onAddRoute(newRoute);
    setNewRoute({
      name: '',
      type: 'point-to-point',
      distance: '',
      stops: 0,
      locations: [],
      is_active: true,
    });
    setShowAddRoute(false);
    
    toast({
      title: 'Route Added',
      description: `${newRoute.name} has been added successfully`,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Routes Section */}
        <div className="form-section">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Route Configuration</h2>
              <p className="text-muted-foreground text-sm">Define vehicle routes and coverage area</p>
            </div>
            {!showAddRoute && (
              <Button
                onClick={() => setShowAddRoute(true)}
                variant="outline"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Route
              </Button>
            )}
          </div>

          {showAddRoute && (
            <div className="border border-border rounded-lg p-4 mb-4 bg-muted/30">
              <h3 className="font-medium text-foreground mb-4">New Route</h3>
              
              <div className="space-y-4">
                <div>
                  <Label>Route Name</Label>
                  <Input
                    placeholder="e.g., Primary Route"
                    value={newRoute.name}
                    onChange={(e) => setNewRoute({ ...newRoute, name: e.target.value })}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Route Type</Label>
                    <Select
                      value={newRoute.type}
                      onValueChange={(value: any) => setNewRoute({ ...newRoute, type: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="point-to-point">Point to Point</SelectItem>
                        <SelectItem value="radius-area">Radius Area</SelectItem>
                        <SelectItem value="city-circuit">City Circuit</SelectItem>
                        <SelectItem value="entire-network">Entire Network</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Distance</Label>
                    <Input
                      placeholder="e.g., 15 km"
                      value={newRoute.distance}
                      onChange={(e) => setNewRoute({ ...newRoute, distance: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Number of Stops</Label>
                  <Input
                    type="number"
                    placeholder="e.g., 10"
                    value={newRoute.stops || ''}
                    onChange={(e) => setNewRoute({ ...newRoute, stops: parseInt(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Key Locations</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      placeholder="Add location name"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddLocation()}
                    />
                    <Button type="button" onClick={handleAddLocation} variant="outline">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {newRoute.locations.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {newRoute.locations.map((location, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full text-sm text-foreground"
                        >
                          <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                          {location}
                          <button
                            type="button"
                            onClick={() => handleRemoveLocation(index)}
                            className="ml-1 hover:text-destructive"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSaveRoute} size="sm">
                    Save Route
                  </Button>
                  <Button
                    onClick={() => setShowAddRoute(false)}
                    variant="outline"
                    size="sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Existing Routes */}
          <div className="space-y-4">
            {routes.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                <Navigation className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No routes configured yet</p>
                <p className="text-sm text-muted-foreground">Add a route to define coverage area</p>
              </div>
            ) : (
              routes.map((route, index) => (
                <div key={index} className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium text-foreground">{route.name}</h4>
                      <span className="badge-type uppercase text-xs">
                        {route.type.replace('-', ' ')}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemoveRoute(index)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <Navigation className="w-4 h-4" />
                      {route.distance}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {route.stops} Stops
                    </span>
                  </div>

                  {route.locations.length > 0 && (
                    <div>
                      <p className="text-xs uppercase text-muted-foreground mb-2">Key Locations</p>
                      <div className="flex flex-wrap gap-2">
                        {route.locations.map((location, locIndex) => (
                          <span
                            key={locIndex}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full text-sm text-foreground"
                          >
                            <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                            {location}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Operating Schedule */}
        <div className="form-section">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-warning" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">Operating Schedule</h3>
              <p className="text-sm text-muted-foreground">Define active hours and operating days</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs uppercase text-muted-foreground mb-2 block">
                Start Time
              </Label>
              <Input
                type="time"
                value={operatingSchedule.start_time}
                onChange={(e) =>
                  onScheduleChange({
                    ...operatingSchedule,
                    start_time: e.target.value,
                  })
                }
              />
            </div>
            
            <div>
              <Label className="text-xs uppercase text-muted-foreground mb-2 block">
                End Time
              </Label>
              <Input
                type="time"
                value={operatingSchedule.end_time}
                onChange={(e) =>
                  onScheduleChange({
                    ...operatingSchedule,
                    end_time: e.target.value,
                  })
                }
              />
            </div>
            
            <div>
              <Label className="text-xs uppercase text-muted-foreground mb-2 block">
                Daily Trips
              </Label>
              <Input
                type="number"
                value={operatingSchedule.daily_trips}
                onChange={(e) =>
                  onScheduleChange({
                    ...operatingSchedule,
                    daily_trips: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
            
            <div>
              <Label className="text-xs uppercase text-muted-foreground mb-2 block">
                Operating Days
              </Label>
              <Select
                value={operatingSchedule.operating_days}
                onValueChange={(value) =>
                  onScheduleChange({
                    ...operatingSchedule,
                    operating_days: value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Daily (Mon-Sun)">Daily (Mon-Sun)</SelectItem>
                  <SelectItem value="Weekdays (Mon-Fri)">Weekdays (Mon-Fri)</SelectItem>
                  <SelectItem value="Weekends (Sat-Sun)">Weekends (Sat-Sun)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Sidebar */}
      <div className="space-y-6">
        <div className="form-section">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-medium text-foreground uppercase text-sm">Route Summary</h3>
          </div>

          <div className="mb-6">
            <p className="text-xs uppercase text-muted-foreground mb-1">Total Routes</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-foreground">{routes.length}</span>
              <span className="text-muted-foreground">configured</span>
            </div>
          </div>

          {routes.length > 0 && (
            <div className="border-t border-border pt-4">
              <p className="text-xs uppercase text-muted-foreground mb-3">Configured Routes</p>
              {routes.map((route, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 py-3 border-b border-border last:border-0"
                >
                  <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                    <Navigation className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{route.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {route.stops} stops · {route.distance}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Schedule Summary */}
        <div className="form-section">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs uppercase text-muted-foreground">Operating Schedule</p>
            <span className="text-xs font-medium text-success">ACTIVE</span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                Hours
              </span>
              <span className="text-foreground font-medium">
                {operatingSchedule.start_time} - {operatingSchedule.end_time}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle className="w-4 h-4" />
                Days
              </span>
              <span className="text-foreground font-medium">
                {operatingSchedule.operating_days}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Navigation className="w-4 h-4" />
                Daily Trips
              </span>
              <span className="text-foreground font-medium">
                ~{operatingSchedule.daily_trips} trips
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}