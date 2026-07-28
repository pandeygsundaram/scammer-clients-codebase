import React from 'react';
import {
  Film, Building2, Home, Wrench, Waves, Mountain, TreePine, Sun, Car, Building,
  Store, LayoutGrid, ShoppingBag, Factory, DoorOpen, Tent, Landmark, Hotel,
  Warehouse, Clapperboard, type LucideIcon,
} from 'lucide-react';

/**
 * Single source of truth for location type icons. The keys are what gets
 * persisted on the location record (`icon`), so the picker grids and every
 * list that renders a location stay in sync.
 */
export const LOCATION_ICON_MAP: Record<string, LucideIcon> = {
  film: Film,
  building2: Building2,
  home: Home,
  wrench: Wrench,
  waves: Waves,
  mountain: Mountain,
  tree: TreePine,
  sun: Sun,
  car: Car,
  building: Building,
  store: Store,
  grid: LayoutGrid,
  shopping: ShoppingBag,
  factory: Factory,
  door: DoorOpen,
  tent: Tent,
  landmark: Landmark,
  hotel: Hotel,
  warehouse: Warehouse,
  clapper: Clapperboard,
};

/** Ordered list used by the icon picker grids. */
export const LOCATION_ICONS: Array<{ key: string; icon: React.ReactNode }> =
  Object.entries(LOCATION_ICON_MAP).map(([key, Icon]) => ({ key, icon: <Icon /> }));

/** Renders a location's saved icon, falling back to a generic building. */
export function LocationIcon({ icon, className }: { icon?: string | null; className?: string }) {
  const Icon = (icon && LOCATION_ICON_MAP[icon]) || Building2;
  return <Icon className={className} />;
}
