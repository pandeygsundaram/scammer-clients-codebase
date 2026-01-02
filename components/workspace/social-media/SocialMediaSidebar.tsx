"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  TrendingUp,
  Users,
  Package,
  Calendar,
  MessageSquare,
  Settings,
  Rss,
} from "lucide-react";



/* ---------------- MENU ITEMS ---------------- */

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/workspace/dashboard" },
  { id: "orders", label: "Orders", icon: ShoppingCart, href: "/workspace/orders" },
  { id: "transactions", label: "Transactions", icon: CreditCard, href: "/workspace/transactions" },
  { id: "pricing", label: "Pricing", icon: TrendingUp, href: "/workspace/pricing" },
  { id: "insights", label: "Insights", icon: TrendingUp, href: "/workspace/insights" },
  { id: "customers", label: "Customers", icon: Users, href: "/workspace/customers" },
  { id: "inventory", label: "Inventory", icon: Package, hasSubmenu: true },
  { id: "calendar", label: "Calendar", icon: Calendar, href: "/workspace/calendar" },
  { id: "contacts", label: "Contacts", icon: MessageSquare, href: "/workspace/contacts" },
  { id: "settings", label: "Settings", icon: Settings, href: "/workspace/settings" },
];

/* ---------------- INVENTORY SUBMENU ---------------- */

const inventorySubmenu = [
  { id: "news-paper", label: "News Paper", href: "/workspace" },
  { id: "magazine", label: "Magazine", href: "/workspace" },
  { id: "web-portal", label: "Web Portal", href: "/workspace/web-portal" },
  { id: "radio", label: "Radio", href: "/radio" },
    { id: "transit-media", label: "Transit Media", href: "/workspace/transit-media" },
  { id: "tv", label: "TV", href: "/radio" },
];

/* ---------------- COMPONENT ---------------- */

export function SocialMediaSidebar() {
  const pathname = usePathname();
  const [inventoryOpen, setInventoryOpen] = React.useState(false);

  /* Auto-open inventory if user is inside workspace inventory routes */
  React.useEffect(() => {
    if (pathname.startsWith("/workspace")) {
      setInventoryOpen(true);
    }
  }, [pathname]);

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">CineArtery</h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href && pathname.startsWith(item.href);

          return (
            <div key={item.id}>
              {item.hasSubmenu ? (
                <button
                  onClick={() => setInventoryOpen(!inventoryOpen)}
                  className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                    pathname.startsWith("/workspace")
                      ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      inventoryOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              ) : (
                <Link
                  href={item.href!}
                  className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </Link>
              )}

              {/* Inventory Submenu */}
              {item.id === "inventory" && inventoryOpen && (
                <div className="bg-gray-50 border-l-2 border-blue-600 ml-6">
                  {inventorySubmenu.map((subItem) => {
                    const isSubActive = pathname.startsWith(subItem.href);

                    return (
                      <Link
                        key={subItem.id}
                        href={subItem.href}
                        className={`w-full flex items-center px-6 py-2.5 text-sm transition-colors ${
                          isSubActive
                            ? "text-blue-600 font-medium bg-blue-50"
                            : "text-gray-600 hover:text-gray-900"
                        }`}
                      >
                        {subItem.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom CTA */}
      <div className="p-6 border-t border-gray-200">
        <div className="bg-blue-600 text-white rounded-lg p-4 text-center">
          <Rss className="w-8 h-8 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">CineArtery</h3>
          <p className="text-xs mb-3 opacity-90">
            Get access to all features on CineArtery
          </p>
          <button className="w-full bg-white text-blue-600 rounded-md py-2 text-sm font-medium hover:bg-gray-100 transition-colors">
            Get Pro
          </button>
        </div>
      </div>
    </div>
  );
}
