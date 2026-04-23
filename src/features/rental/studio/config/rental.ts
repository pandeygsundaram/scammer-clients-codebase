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
} from "lucide-react";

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
