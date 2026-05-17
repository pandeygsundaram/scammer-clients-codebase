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
  Luggage,
  BookOpen,
} from "lucide-react";


export const navGroups = [
  {
    items: [
      {
        id: "overview",
        label: "Overview",
        icon: LayoutDashboard,
        href: "/marketing/overview",
      },
      {
        id: "orders",
        label: "Orders & Booking",
        icon: ShoppingCart,
        href: "/marketing/orders",
      },
      {
        id: "financials",
        label: "Billing & Invoices",
        icon: CreditCard,
        href: "/marketing/financials",
      },
      {
        id: "agreements",
        label: "Agreements",
        icon: FileText,
        href: "/marketing/agreements",
      },
      {
        id: "packages",
        label: "Packages",
        icon: Package,
        href: "/marketing/packages",
      },
      { id: "bundles", label: "Bundles", icon: Boxes, href: "/marketing/bundles" },
    ],
  },
  {
    label: "Inventory",
    items: [
      {
        id: "inventory-newspaper",
        label: "Newspaper",
        icon: Luggage,
        href: "/marketing/newspaper",
      },
      {
        id: "inventory-magazine",
        label: "Magazines",
        icon: BookOpen,
        href: "/marketing/magazines",
      },

    ],
  },
  {
    items: [
      {
        id: "messages",
        label: "Message",
        icon: MessageSquare,
        href: "/marketing/messages",
      },
      {
        id: "calendar",
        label: "Calendar & Schedule",
        icon: CalendarDays,
        href: "/marketing/calendar",
      },
      {
        id: "settings",
        label: "Settings",
        icon: Settings,
        href: "/marketing/settings",
      },
    ],
  },
];

export const bottomTabItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "inventory-newspaper", label: "Inventory", icon: Video },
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
  "inventory-newspaper": "Newspaper",
  "inventory-magazine": "Magazines",
  messages: "Message",
  calendar: "Calendar & Schedule",
  settings: "Settings",
};

export const pageParents: Record<string, string> = {
  "inventory-newspaper": "Inventory",
  "inventory-magazine": "Inventory",
};




