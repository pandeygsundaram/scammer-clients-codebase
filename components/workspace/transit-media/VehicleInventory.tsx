'use client';

import React, { useState } from 'react';
import {
  Plus,
  Search,
  Grid3X3,
  List,
  Edit,
  Eye,
  Trash2,
  MapPin,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import autoRickshaw from '@/assets/vehicles/auto-rickshaw.jpg';
import metroTrain from '@/assets/vehicles/metro-train.jpg';

export interface Vehicle {
  id: string;
  name: string;
  type: string;
  location: string;
  city: string;
  state: string;
  mediaRate: string;
  formats: string[];
  image: string;
  isActive: boolean;
  createdAt: string;
}

const mockVehicles: Vehicle[] = [
  {
    id: 'vh-1767348223488',
    name: 'Auto Rickshaw Fleet',
    type: 'Auto Rickshaw',
    location: 'Andheri West',
    city: 'Mumbai',
    state: 'Maharashtra',
    mediaRate: '₹∞ /day',
    formats: ['Full Wrap', 'Illuminated', '+3 Formats'],
    image: '/assets/vehicles/auto-rickshaw.jpg',
    isActive: true,
    createdAt: '02 JAN 2026',
  },
  {
    id: 'vh-1767348223489',
    name: 'Mumbai Metro - Line 1 Fleet',
    type: 'Metro Train',
    location: 'Versova',
    city: 'Mumbai',
    state: 'Maharashtra',
    mediaRate: 'Custom Quote',
    formats: [],
    image: '/assets/vehicles/metro-train.jpg',
    isActive: true,
    createdAt: '02 JAN 2026',
  },
  {
    id: 'vh-1767348223490',
    name: 'South Mumbai Auto Fleet',
    type: 'Auto Rickshaw',
    location: 'Colaba',
    city: 'Mumbai',
    state: 'Maharashtra',
    mediaRate: 'Custom Quote',
    formats: [],
    image: '/assets/vehicles/auto-rickshaw.jpg',
    isActive: true,
    createdAt: '01 JAN 2026',
  },
];

interface VehicleInventoryProps {
  onCreateNew: () => void;
  onViewVehicle: (vehicle: Vehicle) => void;
}

export function VehicleInventory({
  onCreateNew,
  onViewVehicle,
}: VehicleInventoryProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleVehicleStatus = (vehicleId: string) => {
    setVehicles(
      vehicles.map((v) =>
        v.id === vehicleId ? { ...v, isActive: !v.isActive } : v
      )
    );
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="form-section mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Vehicle Inventory
            </h1>
            <p className="text-muted-foreground">
              Create and manage your transit media fleet
            </p>
          </div>
          <Button
            onClick={onCreateNew}
            className="bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Vehicle
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 bg-primary rounded-full" />
            <span className="text-foreground font-medium">
              Total Vehicles: {filteredVehicles.length}
            </span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search vehicles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 border border-border rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'grid'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            Grid
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <List className="w-4 h-4" />
            List
          </button>
        </div>
      </div>

      {/* Vehicle Grid */}
      <div
        className={`grid gap-6 ${
          viewMode === 'grid'
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1'
        }`}
      >
        {filteredVehicles.map((vehicle) => (
          <div key={vehicle.id} className="inventory-card">
            {/* Image */}
            <div className="relative aspect-[16/9] overflow-hidden">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="p-4">
              {/* Type and Status */}
              <div className="flex items-center justify-between mb-2">
                <span className="badge-type">{vehicle.type}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-success font-medium uppercase">
                    Active
                  </span>
                  <Switch
                    checked={vehicle.isActive}
                    onCheckedChange={() => toggleVehicleStatus(vehicle.id)}
                    className="scale-90"
                  />
                </div>
              </div>

              {/* Name */}
              <h3 className="text-lg font-semibold text-foreground mb-1">
                {vehicle.name}
              </h3>

              {/* Location */}
              <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                <MapPin className="w-4 h-4" />
                {vehicle.location}, {vehicle.city}, {vehicle.state}
              </p>

              {/* Media Rate */}
              <div className="mb-3">
                <p className="text-xs text-muted-foreground">Media Rate</p>
                <p className="text-foreground font-semibold">{vehicle.mediaRate}</p>
                {vehicle.formats.length === 0 && (
                  <p className="text-xs text-destructive">No specs configured</p>
                )}
              </div>

              {/* Formats */}
              {vehicle.formats.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {vehicle.formats.map((format, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 bg-muted rounded text-muted-foreground"
                    >
                      {format}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-4 border-t border-border">
                <Button variant="outline" size="sm" className="flex-1">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <button
                  onClick={() => onViewVehicle(vehicle)}
                  className="icon-button"
                >
                  <Eye className="w-4 h-4 text-muted-foreground" />
                </button>
                <button className="icon-button hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </button>
              </div>

              {/* Created Date */}
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                CREATED: {vehicle.createdAt}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}