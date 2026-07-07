import {
  Clapperboard,
  Shirt,
  Package,
  Camera,
  MapPin,
  Truck,
  User,
  Users,
  Megaphone,
  Briefcase,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { BookingResourceType } from "../../lib/utils/types";

/** Icon + tint per resource type, shared by the table and the expanded row. */
export const TYPE_ICON: Record<BookingResourceType, { icon: LucideIcon; className: string }> = {
  studio: { icon: Clapperboard, className: "bg-violet-50 text-violet-500" },
  costume: { icon: Shirt, className: "bg-pink-50 text-pink-500" },
  prop: { icon: Package, className: "bg-amber-50 text-amber-500" },
  equipment: { icon: Camera, className: "bg-blue-50 text-blue-500" },
  location: { icon: MapPin, className: "bg-emerald-50 text-emerald-500" },
  vehicle: { icon: Truck, className: "bg-orange-50 text-orange-500" },
  cast: { icon: User, className: "bg-indigo-50 text-indigo-500" },
  crew: { icon: Users, className: "bg-cyan-50 text-cyan-500" },
  marketing: { icon: Megaphone, className: "bg-rose-50 text-rose-500" },
  agency: { icon: Briefcase, className: "bg-slate-100 text-slate-500" },
};
