// components/workspace/transit-media/VehicleInventory.tsx

'use client';

import React, { useState, useEffect } from 'react';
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
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { transitMediaAPI } from '@/lib/api/transitMedia';
import type { TransitManagement } from '@/types/transitMedia';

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

interface VehicleInventoryProps {
  onCreateNew: () => void;
  onViewVehicle: (vehicle: Vehicle) => void;
}

export function VehicleInventory({
  onCreateNew,
  onViewVehicle,
}: VehicleInventoryProps) {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      setIsLoading(true);
      const response = await transitMediaAPI.getVehicles();
      
      // Transform API data to Vehicle format
      const transformedVehicles: Vehicle[] = response.data.results.map(
        (item: TransitManagement) => ({
          id: item.id,
          name: item.name,
          type: item.transit_mode.name,
          location: item.area,
          city: item.city.name,
          state: item.state.name,
          mediaRate: 'Custom Quote', // Will be calculated from ad formats
          formats: [], // Will be loaded separately if needed
          image: item.transit_mode.image || '/placeholder-vehicle.png',
          isActive: item.published,
          createdAt: item.created_at
            ? new Date(item.created_at).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }).toUpperCase()
            : 'N/A',
        })
      );

      setVehicles(transformedVehicles);
      console.log(`✅ Loaded ${transformedVehicles.length} vehicles`);
    } catch (error) {
      console.error('Failed to load vehicles:', error);
      toast({
        title: 'Error',
        description: 'Failed to load vehicle inventory',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleVehicleStatus = async (vehicleId: string) => {
    try {
      const vehicle = vehicles.find(v => v.id === vehicleId);
      if (!vehicle) return;

      if (vehicle.isActive) {
        // Unpublish - just update locally for now
        setVehicles(
          vehicles.map((v) =>
            v.id === vehicleId ? { ...v, isActive: false } : v
          )
        );
        toast({
          title: 'Vehicle Unpublished',
          description: 'The vehicle is no longer visible to advertisers.',
        });
      } else {
        // Publish
        await transitMediaAPI.publishVehicle(vehicleId);
        setVehicles(
          vehicles.map((v) =>
            v.id === vehicleId ? { ...v, isActive: true } : v
          )
        );
        toast({
          title: 'Vehicle Published',
          description: 'The vehicle is now visible to advertisers.',
        });
      }
    } catch (error: any) {
      console.error('Failed to toggle vehicle status:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update vehicle status',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) {
      return;
    }

    try {
      await transitMediaAPI.deleteVehicle(vehicleId);
      setVehicles(vehicles.filter(v => v.id !== vehicleId));
      toast({
        title: 'Vehicle Deleted',
        description: 'The vehicle has been removed from your inventory.',
      });
    } catch (error: any) {
      console.error('Failed to delete vehicle:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete vehicle',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading vehicle inventory...</p>
        </div>
      </div>
    );
  }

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
          <Button
            variant="ghost"
            size="sm"
            onClick={loadVehicles}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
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

      {/* Empty State */}
      {filteredVehicles.length === 0 && !isLoading && (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-lg">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-foreground font-medium mb-2">No vehicles found</p>
          <p className="text-muted-foreground mb-6">
            {searchQuery
              ? 'Try adjusting your search filters'
              : 'Get started by creating your first vehicle'}
          </p>
          {!searchQuery && (
            <Button onClick={onCreateNew}>
              <Plus className="w-4 h-4 mr-2" />
              Create New Vehicle
            </Button>
          )}
        </div>
      )}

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
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
              {vehicle.image && vehicle.image !== '/placeholder-vehicle.png' ? (
                <img
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <MapPin className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-4">
              {/* Type and Status */}
              <div className="flex items-center justify-between mb-2">
                <span className="badge-type">{vehicle.type}</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-medium uppercase ${
                      vehicle.isActive ? 'text-success' : 'text-muted-foreground'
                    }`}
                  >
                    {vehicle.isActive ? 'Published' : 'Draft'}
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
                  <p className="text-xs text-destructive">No ad formats configured</p>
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
                <button
                  onClick={() => handleDeleteVehicle(vehicle.id)}
                  className="icon-button hover:bg-destructive/10"
                >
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