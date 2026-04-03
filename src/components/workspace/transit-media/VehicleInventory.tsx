// components/workspace/transit-media/VehicleInventory.tsx

'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit,
  Eye,
  Trash2,
  MapPin,
  Calendar,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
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

export function VehicleInventory({ onCreateNew, onViewVehicle }: VehicleInventoryProps) {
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

      const transformedVehicles: Vehicle[] = response.data.results.map(
        (item: TransitManagement) => ({
          id: item.id,
          name: item.name,
          type: item.transit_mode.name,
          location: item.area,
          city: item.city.name,
          state: item.state.name,
          mediaRate: 'Custom Quote',
          formats: [],
          image: item.transit_mode.image || '/placeholder-vehicle.png',
          isActive: item.published,
          createdAt: item.created_at
            ? new Date(item.created_at)
                .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                .toUpperCase()
            : 'N/A',
        })
      );

      setVehicles(transformedVehicles);
    } catch (error) {
      console.error('Failed to load vehicles:', error);
      toast({ title: 'Error', description: 'Failed to load vehicle inventory', variant: 'destructive' });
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
      const vehicle = vehicles.find((v) => v.id === vehicleId);
      if (!vehicle) return;

      if (vehicle.isActive) {
        setVehicles(vehicles.map((v) => (v.id === vehicleId ? { ...v, isActive: false } : v)));
        toast({ title: 'Vehicle Unpublished', description: 'The vehicle is no longer visible to advertisers.' });
      } else {
        await transitMediaAPI.publishVehicle(vehicleId);
        setVehicles(vehicles.map((v) => (v.id === vehicleId ? { ...v, isActive: true } : v)));
        toast({ title: 'Vehicle Published', description: 'The vehicle is now visible to advertisers.' });
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to update vehicle status', variant: 'destructive' });
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) return;

    try {
      await transitMediaAPI.deleteVehicle(vehicleId);
      setVehicles(vehicles.filter((v) => v.id !== vehicleId));
      toast({ title: 'Vehicle Deleted', description: 'The vehicle has been removed from your inventory.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to delete vehicle', variant: 'destructive' });
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 text-sm font-medium">Loading vehicle inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">

      {/* ── Title Bar ──────────────────────────────────────────────────────── */}
      <div className=" pb-0 flex flex-col gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Vehicle Inventory</h1>
            <p className="text-slate-500 text-sm mt-1">Create and manage your transit media fleet</p>
          </div>
          <Button
            onClick={onCreateNew}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm text-[16px] h-10 px-5"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Vehicle
          </Button>
        </div>

        {/* ── Controls Bar ──────────────────────────────────────────────── */}
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 pr-4">
          {/* Count */}
          <div className="flex items-center gap-3 px-4 py-2 border-r border-slate-100 min-w-fit">
            <div className="w-2 h-2 rounded-full bg-blue-600" />
            <span className="text-sm font-semibold text-slate-700">
              Total Vehicles: {vehicles.length}
            </span>
          </div>

          {/* Search */}
          <div className="flex-1 w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search vehicles..."
                className="pl-10 bg-slate-50 border-transparent focus:bg-white focus:border-slate-200 transition-all rounded-lg h-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Refresh */}
          <Button variant="ghost" size="sm" onClick={loadVehicles} className="gap-2 text-slate-500 hover:text-slate-900 h-9 px-3">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>

          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <Button
              variant="ghost"
              size="sm"
              className={
                viewMode === 'grid'
                  ? 'bg-white shadow-sm text-slate-900 h-8 px-3 hover:bg-white'
                  : 'text-slate-500 hover:text-slate-900 h-8 px-3 hover:bg-slate-200/50'
              }
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="w-4 h-4 mr-2" /> Grid
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={
                viewMode === 'list'
                  ? 'bg-white shadow-sm text-slate-900 h-8 px-3 hover:bg-white'
                  : 'text-slate-500 hover:text-slate-900 h-8 px-3 hover:bg-slate-200/50'
              }
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4 mr-2" /> List
            </Button>
          </div>
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────────────────── */}
      <ScrollArea className="flex-1 pt-6">

        {/* Empty State */}
        {filteredVehicles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Filter className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">No vehicles found</h3>
            <p className="max-w-xs text-center mt-2 text-sm">
              {searchQuery
                ? 'Try adjusting your search filters.'
                : 'Get started by creating your first vehicle.'}
            </p>
            {!searchQuery && (
              <Button onClick={onCreateNew} className="mt-6 bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Create New Vehicle
              </Button>
            )}
            {searchQuery && (
              <Button variant="outline" className="mt-6" onClick={() => setSearchQuery('')}>
                Clear Filters
              </Button>
            )}
          </div>
        )}

        {/* ── Grid View ───────────────────────────────────────────────────── */}
        {filteredVehicles.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onView={onViewVehicle}
                onToggleStatus={toggleVehicleStatus}
                onDelete={handleDeleteVehicle}
              />
            ))}
          </div>
        )}

        {/* ── List View ───────────────────────────────────────────────────── */}
        {filteredVehicles.length > 0 && viewMode === 'list' && (
          <div className="flex flex-col gap-3 pb-20">
            {filteredVehicles.map((vehicle) => (
              <VehicleListRow
                key={vehicle.id}
                vehicle={vehicle}
                onView={onViewVehicle}
                onToggleStatus={toggleVehicleStatus}
                onDelete={handleDeleteVehicle}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GRID CARD  (Figma design)
// ─────────────────────────────────────────────────────────────────────────────

interface CardProps {
  vehicle: Vehicle;
  onView: (v: Vehicle) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

function VehicleCard({ vehicle, onView, onToggleStatus, onDelete }: CardProps) {
  const isActive = vehicle.isActive;

  return (
    <Card
      className={`group overflow-hidden border-slate-200 hover:shadow-md transition-shadow bg-white flex flex-col h-full ${
        !isActive ? 'opacity-90' : ''
      }`}
    >
      {/* ── Image ─────────────────────────────────────────────────────── */}
      <div
        className="relative h-48 bg-slate-100 overflow-hidden cursor-pointer"
        onClick={() => onView(vehicle)}
      >
        {vehicle.image && vehicle.image !== '/placeholder-vehicle.png' ? (
          <img
            src={vehicle.image}
            alt={vehicle.name}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              !isActive ? 'grayscale-[0.5]' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin className="w-12 h-12 text-slate-300" />
          </div>
        )}
      </div>

      {/* ── Body ──────────────────────────────────────────────────────── */}
      <div className="px-4 pb-4 pt-3 flex-1 flex flex-col">

        {/* Type badge + Status toggle */}
        <div className="flex items-center justify-between mb-3">
          <Badge
            variant="secondary"
            className="bg-slate-100 text-slate-700 border-slate-200 font-semibold text-[11px]"
          >
            {vehicle.type}
          </Badge>
          <div
            className="flex items-center gap-2"
            onClick={(e) => { e.stopPropagation(); onToggleStatus(vehicle.id); }}
          >
            <span
              className={`text-[10px] font-bold uppercase tracking-wide ${
                isActive ? 'text-emerald-600' : 'text-slate-400'
              }`}
            >
              {isActive ? 'Active' : 'Paused'}
            </span>
            <Switch
              checked={isActive}
              onCheckedChange={() => onToggleStatus(vehicle.id)}
              className={`scale-75 origin-right ${
                isActive
                  ? 'data-[state=checked]:bg-emerald-500'
                  : 'data-[state=unchecked]:bg-slate-300'
              }`}
            />
          </div>
        </div>

        {/* Name */}
        <h3
          className="font-bold text-slate-900 mb-1 line-clamp-1 cursor-pointer hover:text-blue-600 transition-colors text-[15px]"
          title={vehicle.name}
          onClick={() => onView(vehicle)}
        >
          {vehicle.name}
        </h3>

        {/* Location */}
        <div className="flex items-center text-slate-500 text-sm mb-4 gap-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{vehicle.location}, {vehicle.city}, {vehicle.state}</span>
        </div>

        {/* Media Rate */}
        <div className="mb-3">
          <div className="text-[11px] text-slate-500 mb-0.5">Media Rate</div>
          <div className="font-bold text-[17px] text-slate-900 flex items-baseline gap-1">
            <span className="text-sm font-medium text-slate-600">Custom Quote</span>
          </div>
        </div>

        {/* Format tags */}
        <div className="flex flex-wrap gap-1 mb-4 min-h-[20px]">
          {vehicle.formats.length > 0 ? (
            vehicle.formats.slice(0, 3).map((f, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="text-[10px] h-5 px-1.5 bg-slate-100 text-slate-600 border-slate-200"
              >
                {f}
              </Badge>
            ))
          ) : (
            <span className="text-[11px] text-slate-400 italic">No specs configured</span>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* ── Action Buttons (Figma layout) ────────────────────────── */}
        <div className="flex items-center gap-2 mb-4 pt-2">
          {/* Edit — fills remaining space */}
          <Button
            variant="outline"
            className="flex-1 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 h-9 text-[13px] font-medium"
            onClick={() => {
              // Edit handler — wire to your edit flow as needed
            }}
          >
            <Edit className="w-[14px] h-[14px] mr-1.5" />
            Edit
          </Button>

          {/* View — fixed icon button */}
          <Button
            variant="outline"
            className="w-9 px-0 border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 h-9"
            onClick={() => onView(vehicle)}
            title="View Details"
          >
            <Eye className="w-[15px] h-[15px]" />
          </Button>

          {/* Delete — fixed icon button, red accent */}
          <Button
            variant="outline"
            className="w-9 px-0 border-red-100 bg-red-50/50 text-red-500 hover:bg-red-50 hover:border-red-200 hover:text-red-700 h-9"
            onClick={() => onDelete(vehicle.id)}
            title="Delete Vehicle"
          >
            <Trash2 className="w-[15px] h-[15px]" />
          </Button>
        </div>

        {/* Footer — created date */}
        <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[10px] text-slate-400 font-bold tracking-wider uppercase">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          CREATED: {vehicle.createdAt}
        </div>
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LIST ROW  (Figma list layout)
// ─────────────────────────────────────────────────────────────────────────────

function VehicleListRow({ vehicle, onView, onToggleStatus, onDelete }: CardProps) {
  const isActive = vehicle.isActive;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-center p-4 gap-4">
      {/* Thumbnail */}
      <div className="w-full sm:w-24 h-24 rounded-lg overflow-hidden shrink-0 bg-slate-100">
        {vehicle.image && vehicle.image !== '/placeholder-vehicle.png' ? (
          <img
            src={vehicle.image}
            alt={vehicle.name}
            className={`w-full h-full object-cover ${!isActive ? 'grayscale-[0.5]' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin className="w-8 h-8 text-slate-300" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-center w-full">
        {/* Name + type */}
        <div className="md:col-span-3">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-slate-900 truncate text-[14px]" title={vehicle.name}>
              {vehicle.name}
            </h3>
            <Badge variant="secondary" className="text-[10px] bg-slate-100 text-slate-700 shrink-0">
              {vehicle.type}
            </Badge>
          </div>
          <div className="flex items-center text-slate-500 text-[12px] gap-1">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{vehicle.location}, {vehicle.city}</span>
          </div>
        </div>

        {/* Format tags */}
        <div className="md:col-span-3 flex flex-col gap-1">
          {vehicle.formats.length > 0 ? (
            vehicle.formats.slice(0, 2).map((f, i) => (
              <Badge key={i} variant="secondary" className="text-[10px] h-5 px-1.5 bg-slate-100 text-slate-600 w-fit">
                {f}
              </Badge>
            ))
          ) : (
            <span className="text-[11px] text-slate-400 italic">No specs</span>
          )}
        </div>

        {/* Status toggle */}
        <div className="md:col-span-2 flex items-center gap-2">
          <Switch
            checked={isActive}
            onCheckedChange={() => onToggleStatus(vehicle.id)}
            className={`scale-75 ${
              isActive
                ? 'data-[state=checked]:bg-emerald-500'
                : 'data-[state=unchecked]:bg-slate-300'
            }`}
          />
          <span className={`text-[10px] font-bold uppercase ${isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
            {isActive ? 'Active' : 'Paused'}
          </span>
        </div>

        {/* Rate */}
        <div className="md:col-span-2">
          <div className="text-[10px] text-slate-500 mb-0.5">Rate/Day</div>
          <div className="font-bold text-slate-900 text-sm">Custom Quote</div>
        </div>

        {/* Actions */}
        <div className="md:col-span-2 flex items-center justify-end gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 h-8 px-3 text-[12px] font-medium"
            onClick={() => {/* Edit handler */}}
          >
            <Edit className="w-3.5 h-3.5 mr-1.5" />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
            onClick={() => onView(vehicle)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
            onClick={() => onDelete(vehicle.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
