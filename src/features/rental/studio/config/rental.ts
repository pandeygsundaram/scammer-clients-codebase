import {
  LayoutDashboard,
  CalendarDays,
  ShoppingCart,
  CreditCard,
  FileText,
  Package,
  MessageSquare,
  Settings,
  MapPin,
  Camera,
  Video,
  Truck,
  Clapperboard,
  Shirt,
  Boxes,
  Mic2,
  MonitorPlay,
} from "lucide-react";
import { StudioStatus, StudioType } from "../types/addStudio";

export const navGroups = [
  {
    items: [
      {
        id: "overview",
        label: "Overview",
        icon: LayoutDashboard,
        href: "/rental/overview",
      },
      {
        id: "orders",
        label: "Orders & Booking",
        icon: ShoppingCart,
        href: "/rental/orders",
      },
      {
        id: "financials",
        label: "Billing & Invoices",
        icon: CreditCard,
        href: "/rental/financials",
      },
      {
        id: "agreements",
        label: "Agreements",
        icon: FileText,
        href: "/rental/agreements",
      },
      {
        id: "packages",
        label: "Packages",
        icon: Package,
        href: "/rental/packages",
      },
      { id: "bundles", label: "Bundles", icon: Boxes, href: "/rental/bundles" },
    ],
  },
  {
    label: "Inventory",
    items: [
      {
        id: "inventory-studios",
        label: "Studios",
        icon: Video,
        href: "/rental/inventory-studios",
      },
      {
        id: "inventory-equipment",
        label: "Equipments",
        icon: Camera,
        href: "/rental/inventory-equipment",
      },
      {
        id: "inventory-vehicles",
        label: "Vehicles",
        icon: Truck,
        href: "/rental/inventory-vehicles",
      },
      {
        id: "inventory-locations",
        label: "Locations",
        icon: MapPin,
        href: "/rental/inventory-locations",
      },
      {
        id: "inventory-props",
        label: "Props",
        icon: Clapperboard,
        href: "/rental/inventory-props",
      },
      {
        id: "inventory-costumes",
        label: "Costumes",
        icon: Shirt,
        href: "/rental/inventory-costumes",
      },
    ],
  },
  {
    items: [
      {
        id: "messages",
        label: "Message",
        icon: MessageSquare,
        href: "/rental/messages",
      },
      {
        id: "calendar",
        label: "Calendar & Schedule",
        icon: CalendarDays,
        href: "/rental/calendar",
      },
      {
        id: "settings",
        label: "Settings",
        icon: Settings,
        href: "/rental/settings",
      },
    ],
  },
];

export const bottomTabItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "inventory-studios", label: "Inventory", icon: Video },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "settings", label: "Settings", icon: Settings },
];

export const pageLabels: Record<string, string> = {
  overview: "Overview",
  orders: "Orders & Booking",
  financials: "Billing & Invoices",
  agreements: "Agreements",
  packages: "Packages",
  bundles: "Bundles",
  "inventory-studios": "Studios",
  "inventory-equipment": "Equipments",
  "inventory-vehicles": "Vehicles",
  "inventory-locations": "Locations",
  "inventory-props": "Props",
  "inventory-costumes": "Costumes",
  messages: "Message",
  calendar: "Calendar & Schedule",
  settings: "Settings",
};

export const pageParents: Record<string, string> = {
  "inventory-studios": "Inventory",
  "inventory-equipment": "Inventory",
  "inventory-vehicles": "Inventory",
  "inventory-locations": "Inventory",
  "inventory-props": "Inventory",
  "inventory-costumes": "Inventory",
};

export const filterTabsStudio = [
  {
    value: "Audio",
    label: "Audio",
    icon: Mic2,
  },
  {
    value: "Video",
    label: "Video",
    icon: Video,
  },
];

export const typeConfig: Record<
  StudioType,
  { icon: typeof Mic2; color: string; bg: string; border: string }
> = {
  Audio: {
    icon: Mic2,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200/60",
  },
  Video: {
    icon: Video,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200/60",
  },
  VFX: {
    icon: MonitorPlay,
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-200/60",
  },
};

export const statusConfig: Record<
  StudioStatus,
  { className: string; dot: string }
> = {
  Available: {
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200/60 hover:bg-emerald-50",
    dot: "bg-emerald-500",
  },
  Booked: {
    className: "bg-sky-50 text-sky-700 border-sky-200/60 hover:bg-sky-50",
    dot: "bg-sky-500",
  },
  Maintenance: {
    className:
      "bg-amber-50 text-amber-700 border-amber-200/60 hover:bg-amber-50",
    dot: "bg-amber-500",
  },
};
