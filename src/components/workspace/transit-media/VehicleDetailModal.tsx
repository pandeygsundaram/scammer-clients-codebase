// components/workspace/transit-media/VehicleDetailModal.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { X, MapPin, Calendar, Loader2, LayoutGrid } from 'lucide-react';
import { Vehicle } from './VehicleInventory';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { transitMediaAPI } from '@/lib/api/transitMedia';

// ── Raw API shapes ───────────────────────────────────────────────────────────
interface ApiAdFormat {
  id: string;
  name: string;
  description: string;
  material_specification: string;
  cost_per_day: string;
  installation: string | null;
  maintenance: string | null;
  tax: string;
  images: string[];
  dimension: Record<string, string | number> | null;
  vehicle_data: Array<{ id: number; label: string; value: string }>;
  discount: {
    vehicle: Array<{ id: string; min_qty: number; max_qty: number; discount: string; type: string }>;
    days: Array<{ id: string; min_qty: number; max_qty: number; discount: string; type: string }>;
  };
}

interface ApiRoute {
  id: string;
  type: string;
  route_name: string;
  coverage_area: string;
  waypoint: string[];
  is_active: boolean;
}

interface ApiSchedule {
  id: string;
  start_time: string;
  end_time: string;
  daily_trips: number;
  operating_days: string;
  is_active: boolean;
}

interface VehicleDetailModalProps {
  vehicle: Vehicle;
  onClose: () => void;
}

// Format a HH:MM:SS time string nicely
function fmtTime(t: string): string {
  if (!t) return '—';
  const [h, m] = t.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

function fmtRupee(val: string | null | undefined): string {
  if (!val) return '—';
  const n = parseFloat(val);
  return isNaN(n) ? '—' : `₹${n.toLocaleString('en-IN')}`;
}

function calcTotalArea(dimension: Record<string, string | number> | null): string {
  if (!dimension) return '—';
  // Try to find width/height pairs and sum areas
  const entries = Object.entries(dimension).filter(([k]) => k !== 'id');
  let area = 0;
  // Hood
  const hw = parseFloat((dimension.hood_width as string) || '0');
  const hh = parseFloat((dimension.hood_height as string) || '0');
  if (hw && hh) area += hw * hh;
  // Back
  const bw = parseFloat((dimension.back_size_width || dimension.back_panel_width || '0') as string);
  const bh = parseFloat((dimension.back_size_height || dimension.back_panel_height || '0') as string);
  if (bw && bh) area += bw * bh;
  // Side (×2 for both sides)
  const sw = parseFloat((dimension.side_size_width || dimension.side_panel_width || '0') as string);
  const sh = parseFloat((dimension.side_size_height || dimension.side_panel_height || '0') as string);
  if (sw && sh) area += sw * sh * 2;
  // Generic width/height
  const gw = parseFloat((dimension.width as string) || '0');
  const gh = parseFloat((dimension.height as string) || '0');
  if (gw && gh && !hw && !bw && !sw) area += gw * gh;
  return area > 0 ? `${area.toFixed(1)} sq ft` : '—';
}

export function VehicleDetailModal({ vehicle, onClose }: VehicleDetailModalProps) {
  const [adFormats, setAdFormats] = useState<ApiAdFormat[]>([]);
  const [routes, setRoutes] = useState<ApiRoute[]>([]);
  const [schedule, setSchedule] = useState<ApiSchedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadVehicleDetails(); }, [vehicle.id]);

  const loadVehicleDetails = async () => {
    try {
      setIsLoading(true);

      // Fetch in parallel — each returns { status, data: [...] }
      const [formatsRes, routesRes, scheduleRes] = await Promise.allSettled([
        transitMediaAPI.getAdFormats(vehicle.id),
        transitMediaAPI.getRoutes(vehicle.id),
        transitMediaAPI.getSchedule(vehicle.id),
      ]);

      if (formatsRes.status === 'fulfilled') {
        const data = formatsRes.value?.data;
        setAdFormats(Array.isArray(data) ? data : []);
      }

      if (routesRes.status === 'fulfilled') {
        const data = routesRes.value?.data;
        setRoutes(Array.isArray(data) ? data : []);
      } else {
        console.warn('Routes fetch failed:', (routesRes as any).reason?.message);
      }

      if (scheduleRes.status === 'fulfilled') {
        const data = scheduleRes.value?.data;
        setSchedule(Array.isArray(data) && data.length > 0 ? data[0] : null);
      } else {
        console.warn('Schedule fetch failed:', (scheduleRes as any).reason?.message);
      }
    } catch (error) {
      console.error('Failed to load vehicle details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg h-full bg-white shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{vehicle.name}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="secondary" className="bg-gray-100 text-gray-700 text-xs">{vehicle.type}</Badge>
                <span className="text-gray-400">•</span>
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {vehicle.location}, {vehicle.city}, {vehicle.state}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 space-y-6">

            {/* Vehicle Image */}
            <div className="relative rounded-xl overflow-hidden bg-gray-100">
              {vehicle.image && vehicle.image !== '/placeholder-vehicle.png' ? (
                <img src={vehicle.image} alt={vehicle.name} className="w-full aspect-video object-cover" />
              ) : (
                <div className="w-full aspect-video flex items-center justify-center">
                  <LayoutGrid className="w-16 h-16 text-gray-300" />
                </div>
              )}
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 border border-gray-200 rounded-lg">
                <p className="text-xs uppercase text-gray-400 mb-1">Status</p>
                <p className="text-gray-900 font-medium flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${vehicle.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                  {vehicle.isActive ? 'Published' : 'Draft'}
                </p>
              </div>
              <div className="p-3 border border-gray-200 rounded-lg">
                <p className="text-xs uppercase text-gray-400 mb-1">Vehicle ID</p>
                <p className="text-blue-600 font-mono text-xs">{vehicle.id.slice(0, 8).toUpperCase()}…</p>
              </div>
              <div className="p-3 border border-gray-200 rounded-lg">
                <p className="text-xs uppercase text-gray-400 mb-1">Added On</p>
                <p className="text-gray-900 font-medium text-sm flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  {vehicle.createdAt !== 'N/A' ? vehicle.createdAt : '—'}
                </p>
              </div>
              <div className="p-3 border border-gray-200 rounded-lg">
                <p className="text-xs uppercase text-gray-400 mb-1">Ad Formats</p>
                <p className="text-gray-900 font-medium">{adFormats.length} format{adFormats.length !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Operating Location */}
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-gray-400" />
                <p className="text-xs uppercase text-gray-400">Operating Location</p>
              </div>
              <p className="text-gray-900 font-medium">{vehicle.location}, {vehicle.city}, {vehicle.state}</p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : (
              <>
                {/* ── Ad Formats ─────────────────────────────────────────── */}
                {adFormats.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                      <span className="text-blue-600">≋</span> AD FORMATS ({adFormats.length})
                    </h3>
                    <div className="space-y-4">
                      {adFormats.map((fmt, idx) => {
                        const lighting = fmt.vehicle_data.find(d =>
                          d.label.toLowerCase().includes('light')
                        )?.value || '—';

                        return (
                          <div key={fmt.id} className="border border-gray-200 rounded-xl p-4">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                                {idx + 1}
                              </span>
                              <span className="font-semibold text-gray-900">{fmt.name}</span>
                            </div>

                            {fmt.description && (
                              <p className="text-sm text-gray-500 mb-3 leading-relaxed">{fmt.description}</p>
                            )}

                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3">
                              <div>
                                <p className="text-xs text-gray-400 uppercase mb-0.5">Daily Rate</p>
                                <p className="font-semibold text-blue-600">{fmtRupee(fmt.cost_per_day)}<span className="text-gray-400 font-normal text-xs">/day</span></p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase mb-0.5">Total Area</p>
                                <p className="font-semibold text-gray-900">{calcTotalArea(fmt.dimension)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase mb-0.5">Installation</p>
                                <p className="font-semibold text-gray-900">{fmt.installation ? fmtRupee(fmt.installation) : 'Free'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase mb-0.5">Maintenance</p>
                                <p className="font-semibold text-gray-900">{fmt.maintenance ? fmtRupee(fmt.maintenance) : '₹0'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase mb-0.5">GST</p>
                                <p className="font-semibold text-gray-900">{fmt.tax ? `${parseFloat(fmt.tax)}%` : '—'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase mb-0.5">Lighting</p>
                                <p className="font-semibold text-gray-900 capitalize">{lighting}</p>
                              </div>
                            </div>

                            {/* Dimensions */}
                            {fmt.dimension && (
                              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                                <p className="text-xs text-gray-400 uppercase mb-2">Dimensions</p>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                  {Object.entries(fmt.dimension)
                                    .filter(([k]) => k !== 'id')
                                    .map(([k, v]) => (
                                      <div key={k}>
                                        <span className="text-gray-500">{k.replace(/_/g, ' ')}:</span>{" "}
                                        <span className="font-medium text-gray-900">{v} ft</span>
                                      </div>
                                    ))}
                                </div>
                              </div>
                            )}

                            {/* Vehicle Details */}
                            {fmt.vehicle_data.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {fmt.vehicle_data.map(vd => (
                                  <span key={vd.id} className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
                                    {vd.label}: {vd.value}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Discounts */}
                            {(fmt.discount?.vehicle?.length > 0 || fmt.discount?.days?.length > 0) && (
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <p className="text-xs text-gray-400 uppercase mb-2">Discount Tiers</p>
                                {fmt.discount.vehicle.length > 0 && (
                                  <div className="mb-2">
                                    <p className="text-xs font-medium text-gray-600 mb-1">By Volume</p>
                                    <div className="flex flex-wrap gap-1">
                                      {fmt.discount.vehicle.map(d => (
                                        <span key={d.id} className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-100">
                                          {d.min_qty}–{d.max_qty}: {parseFloat(d.discount)}% off
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {fmt.discount.days.length > 0 && (
                                  <div>
                                    <p className="text-xs font-medium text-gray-600 mb-1">By Duration</p>
                                    <div className="flex flex-wrap gap-1">
                                      {fmt.discount.days.map(d => (
                                        <span key={d.id} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-100">
                                          {d.min_qty}–{d.max_qty} days: {parseFloat(d.discount)}% off
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── Routes ─────────────────────────────────────────────── */}
                {routes.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                      <span className="text-blue-600">⟿</span> ROUTES ({routes.length})
                    </h3>
                    <div className="space-y-3">
                      {routes.map(route => (
                        <div key={route.id} className="p-4 border border-gray-200 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-900">{route.route_name}</h4>
                            <Badge variant="outline" className="text-xs capitalize">
                              {route.type.replace(/_/g, ' ')}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
                            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{route.coverage_area}</span>
                            {route.waypoint.length > 0 && (
                              <>
                                <span>•</span>
                                <span>{route.waypoint.length} stop{route.waypoint.length !== 1 ? 's' : ''}</span>
                              </>
                            )}
                          </div>
                          {route.waypoint.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {route.waypoint.map((wp, i) => (
                                <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                                  {wp}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Operating Schedule ──────────────────────────────────── */}
                {schedule && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                      <span className="text-blue-600">◷</span> OPERATING SCHEDULE
                    </h3>
                    <div className="p-4 border border-gray-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Operating Hours</span>
                        <span className="font-semibold text-gray-900 text-sm">
                          {fmtTime(schedule.start_time)} – {fmtTime(schedule.end_time)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Operating Days</span>
                        <span className="font-semibold text-gray-900 text-sm capitalize">{schedule.operating_days}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Daily Trips</span>
                        <span className="font-semibold text-gray-900 text-sm">~{schedule.daily_trips} trips</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Status</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${schedule.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {schedule.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* No data state */}
                {adFormats.length === 0 && routes.length === 0 && !schedule && (
                  <div className="text-center py-8 text-gray-400">
                    <LayoutGrid className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">No details configured yet</p>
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
