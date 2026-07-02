import {
  Camera,
  Aperture,
  Sun,
  Plane,
  Zap,
  Mic2,
  Move,
  LucideIcon,
} from "lucide-react";

/* ── Category filter tabs ────────────────────────────────────── */

export const equipmentFilterTabs: {
  value: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: "camera", label: "Camera", icon: Camera },
  { value: "lenses", label: "Lenses", icon: Aperture },
  { value: "lights", label: "Lights", icon: Sun },
  { value: "drone", label: "Drone", icon: Plane },
  { value: "generator", label: "Generator", icon: Zap },
  { value: "audio", label: "Audio", icon: Mic2 },
  { value: "stabilizers", label: "Stabilizers", icon: Move },
];

/** Map a main_category.code (from the API) → filter tab value */
export const categoryCodeToTab: Record<string, string> = {
  camera: "camera",
  lenses: "lenses",
  lens: "lenses",
  lights: "lights",
  light: "lights",
  drone: "drone",
  generator: "generator",
  audio: "audio",
  stabilizers: "stabilizers",
  stabilizer: "stabilizers",
};

/* ── Sort options ────────────────────────────────────────────── */

export type EquipmentSortKey = "name" | "brand" | "utilization" | "rentals";

export const equipmentSortOptions: { value: EquipmentSortKey; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "brand", label: "Brand" },
  { value: "utilization", label: "Utilization" },
  { value: "rentals", label: "Total Rentals" },
];

/* ── Status config ───────────────────────────────────────────── */

export type EquipmentStatus = "Available" | "Rented Out";

export const equipmentStatusConfig: Record<
  EquipmentStatus,
  { className: string; dot: string }
> = {
  Available: {
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200/60 hover:bg-emerald-50",
    dot: "bg-emerald-500",
  },
  "Rented Out": {
    className: "bg-orange-50 text-orange-700 border-orange-200/60 hover:bg-orange-50",
    dot: "bg-orange-500",
  },
};

/* ── Condition config ────────────────────────────────────────── */

export const conditionColors: Record<string, string> = {
  Excellent: "text-emerald-600",
  Good: "text-amber-600",
  Fair: "text-orange-500",
  Poor: "text-red-500",
};

/* ── Category badge colors ───────────────────────────────────── */

export const categoryBadgeConfig: Record<
  string,
  { color: string; bg: string; border: string; icon: LucideIcon }
> = {
  camera: {
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200/60",
    icon: Camera,
  },
  lenses: {
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200/60",
    icon: Aperture,
  },
  lights: {
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200/60",
    icon: Sun,
  },
  drone: {
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200/60",
    icon: Plane,
  },
  generator: {
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200/60",
    icon: Zap,
  },
  audio: {
    color: "text-pink-600",
    bg: "bg-pink-50",
    border: "border-pink-200/60",
    icon: Mic2,
  },
  stabilizers: {
    color: "text-teal-600",
    bg: "bg-teal-50",
    border: "border-teal-200/60",
    icon: Move,
  },
};
