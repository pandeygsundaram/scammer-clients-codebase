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
import { Route, OperatingSchedule } from '../vehicleData';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Step3RouteDetailsProps {
  routes: Route[];
  onRoutesChange: (routes: Route[]) => void;
  operatingSchedule: OperatingSchedule;
  onScheduleChange: (schedule: OperatingSchedule) => void;
}

export function Step3RouteDetails({
  routes,
  onRoutesChange,
  operatingSchedule,
  onScheduleChange,
}: Step3RouteDetailsProps) {
  const [routeEnabled, setRouteEnabled] = useState(true);
  const [scheduleEnabled, setScheduleEnabled] = useState(true);

  // Default route if none exists
  React.useEffect(() => {
    if (routes.length === 0) {
      onRoutesChange([
        {
          id: 'primary',
          name: 'Primary Route',
          type: 'point-to-point',
          distance: '15 km',
          stops: 3,
          locations: ['Central Station', 'City Mall', 'Tech Park'],
        },
      ]);
    }
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Route Details Header */}
        <div className="form-section">
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Route Details
          </h2>
          <p className="text-muted-foreground">
            Define operating routes, coverage area, and key locations for this
            vehicle.
          </p>
        </div>

        {/* Route Configuration */}
        <div className="form-section">
          <div className="section-toggle mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Navigation className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">
                  Route Configuration
                </h3>
                <p className="text-sm text-muted-foreground">
                  Define vehicle path and coverage area
                </p>
              </div>
            </div>
            <Switch
              checked={routeEnabled}
              onCheckedChange={setRouteEnabled}
            />
          </div>

          {routeEnabled && (
            <div className="space-y-4">
              {routes.map((route) => (
                <div key={route.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium text-foreground">
                        {route.name}
                      </h4>
                      <span className="badge-type uppercase text-xs">
                        {route.type.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="icon-button">
                        <Pencil className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button className="icon-button">
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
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

                  <div>
                    <p className="text-xs uppercase text-muted-foreground mb-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      Key Locations Covered
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {route.locations.map((location) => (
                        <span
                          key={location}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full text-sm text-foreground"
                        >
                          <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                          {location}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              <button className="w-full py-3 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" />
                Add Another Route Variant
              </button>
            </div>
          )}
        </div>

        {/* Operating Schedule */}
        <div className="form-section">
          <div className="section-toggle mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-warning" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">
                  Operating Schedule
                </h3>
                <p className="text-sm text-muted-foreground">
                  Manage active hours and shifts
                </p>
              </div>
            </div>
            <Switch
              checked={scheduleEnabled}
              onCheckedChange={setScheduleEnabled}
            />
          </div>

          {scheduleEnabled && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-xs uppercase text-muted-foreground mb-2 block">
                  Start Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="time"
                    value={operatingSchedule.startTime}
                    onChange={(e) =>
                      onScheduleChange({
                        ...operatingSchedule,
                        startTime: e.target.value,
                      })
                    }
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground mb-2 block">
                  End Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="time"
                    value={operatingSchedule.endTime}
                    onChange={(e) =>
                      onScheduleChange({
                        ...operatingSchedule,
                        endTime: e.target.value,
                      })
                    }
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground mb-2 block">
                  Daily Trips
                </label>
                <div className="relative">
                  <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="number"
                    value={operatingSchedule.dailyTrips}
                    onChange={(e) =>
                      onScheduleChange({
                        ...operatingSchedule,
                        dailyTrips: parseInt(e.target.value) || 0,
                      })
                    }
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground mb-2 block">
                  Operating Days
                </label>
                <Select
                  value={operatingSchedule.operatingDays}
                  onValueChange={(value) =>
                    onScheduleChange({
                      ...operatingSchedule,
                      operatingDays: value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Daily (Mon-Sun)">
                      Daily (Mon-Sun)
                    </SelectItem>
                    <SelectItem value="Weekdays (Mon-Fri)">
                      Weekdays (Mon-Fri)
                    </SelectItem>
                    <SelectItem value="Weekends (Sat-Sun)">
                      Weekends (Sat-Sun)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Route Summary Sidebar */}
      <div className="space-y-6">
        <div className="form-section">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-medium text-foreground uppercase text-sm">
              Route Summary
            </h3>
          </div>

          <div className="mb-6">
            <p className="text-xs uppercase text-muted-foreground mb-1">
              Total Network Coverage
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-foreground">
                {routes.length}
              </span>
              <span className="text-muted-foreground">active routes</span>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs uppercase text-muted-foreground">
                Configured Routes
              </p>
              <span className="text-xs font-medium text-success bg-success-muted px-2 py-0.5 rounded">
                {routes.length} ACTIVE
              </span>
            </div>

            {routes.map((route) => (
              <div
                key={route.id}
                className="flex items-center gap-3 py-3 border-b border-border last:border-0"
              >
                <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                  <Navigation className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">
                    {route.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ⊕ {route.stops} stops · {route.distance}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operating Schedule Summary */}
        {scheduleEnabled && (
          <div className="form-section">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs uppercase text-muted-foreground">
                Operating Schedule
              </p>
              <span className="text-xs font-medium text-success">ACTIVE</span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  Operating Hours
                </span>
                <span className="text-foreground font-medium">
                  {operatingSchedule.startTime.replace(':', ':')} -{' '}
                  {operatingSchedule.endTime.replace(':', ':')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle className="w-4 h-4" />
                  Days Active
                </span>
                <span className="text-foreground font-medium">
                  {operatingSchedule.operatingDays}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Navigation className="w-4 h-4" />
                  Daily Trips
                </span>
                <span className="text-foreground font-medium">
                  ~{operatingSchedule.dailyTrips} trips
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-success flex items-center gap-2">
                <span className="w-2 h-2 bg-success rounded-full" />
                Live Configuration Preview
              </p>
            </div>
          </div>
        )}

        {/* Optimization Tip */}
        <div className="info-tip">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-info/10 rounded-lg flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4 text-info" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">
                Optimization Tip
              </p>
              <p className="text-sm text-info">
                Adding detailed waypoints and accurate operating hours increases
                ad relevance by 40%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}