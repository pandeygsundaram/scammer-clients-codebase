"use client";

import React from "react";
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

interface SocialMediaSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "transactions", label: "Transactions", icon: CreditCard },
  { id: "pricing", label: "Pricing", icon: TrendingUp },
  { id: "insights", label: "Insights", icon: TrendingUp },
  { id: "customers", label: "Customers", icon: Users },
  { id: "inventory", label: "Inventory", icon: Package, hasSubmenu: true },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "contacts", label: "Contacts", icon: MessageSquare },
  { id: "settings", label: "Settings", icon: Settings },
];

const inventorySubmenu = [
  { id: "news-paper", label: "News Paper" },
  { id: "magazine", label: "Magazine" },
  { id: "web-portal", label: "Web Portal" },
  { id: "radio", label: "Radio" },
  { id: "tv", label: "TV" },
];

export function SocialMediaSidebar({
  activeSection,
  onSectionChange,
}: SocialMediaSidebarProps) {
  const [inventoryOpen, setInventoryOpen] = React.useState(true);

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">CineArtery</h1>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <div key={item.id}>
              <button
                onClick={() => {
                  if (item.id === "inventory") {
                    setInventoryOpen(!inventoryOpen);
                  } else {
                    onSectionChange(item.id);
                  }
                }}
                className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.hasSubmenu && (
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
                )}
              </button>

              {/* Inventory Submenu */}
              {item.id === "inventory" && inventoryOpen && (
                <div className="bg-gray-50 border-l-2 border-blue-600 ml-6">
                  {inventorySubmenu.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={() => onSectionChange(subItem.id)}
                      className={`w-full flex items-center px-6 py-2.5 text-sm transition-colors ${
                        activeSection === subItem.id
                          ? "text-blue-600 font-medium"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {subItem.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Section */}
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