// components/workspace/transit-media/vehicle-form/Step3RouteDetails.tsx - COMPLETE FIXED

'use client';

import React, { useState } from 'react';
import { Plus, MapPin, Trash2, Clock, Calendar, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { CreateRoutePayload, CreateSchedulePayload, RouteType } from '@/types/transitMedia';

interface Step3RouteDetailsProps {
  routes: CreateRoutePayload[];
  onAddRoute: (route: CreateRoutePayload) => void;
  onRemoveRoute: (index: number) => void;
  operatingSchedule: CreateSchedulePayload;
  onScheduleChange: (schedule: CreateSchedulePayload) => void;
}

const routeTypes: { value: RouteType; label: string }[] = [
  { value: 'point_to_point', label: 'Point to Point' },
  { value: 'radius_area', label: 'Radius Area' },
  { value: 'city_circuit', label: 'City Circuit' },
  { value: 'entire_network', label: 'Entire Network' },
];

const operatingDaysOptions = [
  { value: 'daily', label: 'Daily (Mon-Sun)' },
  { value: 'weekdays', label: 'Weekdays (Mon-Fri)' },
  { value: 'weekends', label: 'Weekends (Sat-Sun)' },
];

export function Step3RouteDetails({
  routes,
  onAddRoute,
  onRemoveRoute,
  operatingSchedule,
  onScheduleChange,
}: Step3RouteDetailsProps) {
  const [showRouteForm, setShowRouteForm] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [routeFormData, setRouteFormData] = useState({
    name: '',
    type: 'point_to_point' as RouteType,
    distance: '',
    stops: 0,
    locations: [''],
  });

  const handleAddLocation = () => {
    setRouteFormData({
      ...routeFormData,
      locations: [...routeFormData.locations, ''],
    });
  };

  const handleRemoveLocation = (index: number) => {
    const newLocations = routeFormData.locations.filter((_, i) => i !== index);
    setRouteFormData({ ...routeFormData, locations: newLocations });
  };

  const handleLocationChange = (index: number, value: string) => {
    const newLocations = [...routeFormData.locations];
    newLocations[index] = value;
    setRouteFormData({ ...routeFormData, locations: newLocations });
  };

  const validateRoute = (): boolean => {
    const errors: string[] = [];

    if (!routeFormData.name.trim()) {
      errors.push('Route name is required');
    }

    if (!routeFormData.distance.trim()) {
      errors.push('Coverage area/distance is required');
    }

    const validLocations = routeFormData.locations.filter(loc => loc.trim() !== '');
    if (validLocations.length === 0) {
      errors.push('At least one location is required');
    }

    setFormErrors(errors);
    return errors.length === 0;
  };

  const handleSaveRoute = () => {
    console.log('🔍 Validating route before save...');
    console.log('📋 Form data:', routeFormData);

    if (!validateRoute()) {
      console.error('❌ Validation failed');
      return;
    }

    const validLocations = routeFormData.locations.filter(loc => loc.trim() !== '');
    
    console.log('✅ Validation passed');
    console.log('📍 Valid locations:', validLocations);
    console.log('📍 Number of valid locations:', validLocations.length);

    const newRoute: CreateRoutePayload = {
      name: routeFormData.name.trim(),
      type: routeFormData.type,
      distance: routeFormData.distance.trim(),
      stops: routeFormData.stops || validLocations.length,
      locations: validLocations,
      is_active: true,
    };

    console.log('💾 Prepared route object:', JSON.stringify(newRoute, null, 2));
    console.log('💾 Route locations array:', newRoute.locations);
    console.log('💾 Locations is array?:', Array.isArray(newRoute.locations));
    console.log('💾 Locations length:', newRoute.locations.length);

    onAddRoute(newRoute);
    
    setRouteFormData({
      name: '',
      type: 'point_to_point',
      distance: '',
      stops: 0,
      locations: [''],
    });
    setFormErrors([]);
    setShowRouteForm(false);
  };

  const handleCancelRoute = () => {
    setShowRouteForm(false);
    setRouteFormData({
      name: '',
      type: 'point_to_point',
      distance: '',
      stops: 0,
      locations: [''],
    });
    setFormErrors([]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Route Configuration */}
      <div className="form-section">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Route Configuration</h2>
              <p className="text-sm text-muted-foreground">Define vehicle path and coverage area</p>
            </div>
          </div>
          <Switch checked={true} />
        </div>

        {/* Existing Routes */}
        {routes.length > 0 && (
          <div className="space-y-4 mb-6">
            {routes.map((route, index) => (
              <div key={index} className="p-4 border border-border rounded-lg bg-muted/30">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium text-foreground">{route.name}</h3>
                      <Badge variant="outline" className="uppercase text-xs">
                        {route.type.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {route.distance}
                      </span>
                      <span>•</span>
                      <span>{route.stops} Stops</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveRoute(index)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {route.locations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground uppercase mb-2">Key Locations Covered</p>
                    <div className="flex flex-wrap gap-2">
                      {route.locations.map((location, locIndex) => (
                        <Badge key={locIndex} variant="secondary" className="text-xs">
                          • {location}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Add Route Form */}
        {showRouteForm ? (
          <div className="p-6 border-2 border-primary/20 rounded-lg bg-primary/5">
            {/* Form Errors */}
            {formErrors.length > 0 && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <ul className="list-disc list-inside">
                    {formErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              {/* Route Name and Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Route Name *</Label>
                  <Input
                    placeholder="e.g. Primary Route"
                    value={routeFormData.name}
                    onChange={(e) => setRouteFormData({ ...routeFormData, name: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Route Type *</Label>
                  <Select
                    value={routeFormData.type}
                    onValueChange={(value: RouteType) => 
                      setRouteFormData({ ...routeFormData, type: value })
                    }
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {routeTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Distance and Stops */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Coverage Area / Distance *</Label>
                  <Input
                    placeholder="e.g. 15 km"
                    value={routeFormData.distance}
                    onChange={(e) => setRouteFormData({ ...routeFormData, distance: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Number of Stops (Optional)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 3"
                    value={routeFormData.stops || ''}
                    onChange={(e) => setRouteFormData({ ...routeFormData, stops: parseInt(e.target.value) || 0 })}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Locations */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Key Locations / Waypoints *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddLocation}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Location
                  </Button>
                </div>
                <div className="space-y-2">
                  {routeFormData.locations.map((location, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex-1">
                        <Input
                          placeholder={`Location ${index + 1} (e.g. Central Station)`}
                          value={location}
                          onChange={(e) => handleLocationChange(index, e.target.value)}
                        />
                      </div>
                      {routeFormData.locations.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveLocation(index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Add at least one location. Empty locations will be ignored.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button variant="ghost" onClick={handleCancelRoute}>
                  Cancel
                </Button>
                <Button onClick={handleSaveRoute} className="bg-primary text-primary-foreground">
                  Save Route
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowRouteForm(true)}
            className="w-full p-6 border-2 border-dashed border-border rounded-lg hover:border-primary transition-colors flex items-center justify-center gap-2 text-muted-foreground hover:text-primary"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">Add Another Route Variant</span>
          </button>
        )}
      </div>

      {/* Operating Schedule */}
      <div className="form-section">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Operating Schedule</h2>
              <p className="text-sm text-muted-foreground">Manage active hours and shifts</p>
            </div>
          </div>
          <Switch
            checked={operatingSchedule.is_active}
            onCheckedChange={(checked) =>
              onScheduleChange({ ...operatingSchedule, is_active: checked })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Operating Hours */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Operating Hours</Label>
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Start Time</Label>
                <Input
                  type="time"
                  value={operatingSchedule.start_time}
                  onChange={(e) =>
                    onScheduleChange({ ...operatingSchedule, start_time: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">End Time</Label>
                <Input
                  type="time"
                  value={operatingSchedule.end_time}
                  onChange={(e) =>
                    onScheduleChange({ ...operatingSchedule, end_time: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Days Active */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Days Active</Label>
            <Select
              value={operatingSchedule.operating_days}
              onValueChange={(value) =>
                onScheduleChange({ ...operatingSchedule, operating_days: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {operatingDaysOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Daily Trips */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Daily Trips</Label>
            <Input
              type="number"
              value={operatingSchedule.daily_trips}
              onChange={(e) =>
                onScheduleChange({
                  ...operatingSchedule,
                  daily_trips: parseInt(e.target.value) || 0,
                })
              }
              placeholder="e.g. 15"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Average trips per day
            </p>
          </div>
        </div>
      </div>

      {/* Route Summary */}
      <div className="form-section bg-muted/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-medium text-foreground">Route Summary</h3>
          </div>
        </div>

        <div className="space-y-6">
          {/* Total Network Coverage */}
          <div className="bg-background rounded-lg p-4">
            <p className="text-xs text-muted-foreground uppercase mb-2">Total Network Coverage</p>
            <p className="text-3xl font-bold text-foreground">{routes.length}</p>
            <p className="text-sm text-muted-foreground">active routes</p>
          </div>

          {/* Configured Routes */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-muted-foreground uppercase">Configured Routes</p>
              {routes.length > 0 && (
                <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5">
                  {routes.length} Active
                </Badge>
              )}
            </div>
            
            {routes.length > 0 ? (
              <div className="space-y-2">
                {routes.map((route, index) => (
                  <div key={index} className="bg-background rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="w-3 h-3 text-primary" />
                      <p className="font-medium text-sm text-foreground">{route.name}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{route.stops || route.locations.length} stops</span>
                      <span>•</span>
                      <span>{route.distance}</span>
                      <span>•</span>
                      <span>{route.locations.length} locations</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No routes configured yet</p>
            )}
          </div>

          {/* Operating Schedule Summary */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-muted-foreground uppercase">Operating Schedule</p>
              <Badge variant="outline" className="text-success border-success/30 bg-success/5">
                Active
              </Badge>
            </div>
            
            <div className="bg-background rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <p className="text-sm text-foreground">
                  {operatingSchedule.start_time} - {operatingSchedule.end_time}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <p className="text-sm text-foreground">
                  {operatingSchedule.operating_days}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                <p className="text-sm text-foreground">
                  ~{operatingSchedule.daily_trips} trips/day
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
