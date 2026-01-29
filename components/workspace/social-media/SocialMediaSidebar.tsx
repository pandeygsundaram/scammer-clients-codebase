// components/workspace/SocialMediaSidebar.tsx - WITH ENHANCED DEBUGGING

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
  Loader2,
} from "lucide-react";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";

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

/* ---------------- COMPONENT ---------------- */

export function SocialMediaSidebar() {
  const pathname = usePathname();
  const [inventoryOpen, setInventoryOpen] = React.useState(false);
  const [inventorySubmenu, setInventorySubmenu] = React.useState<Array<{
    id: string;
    label: string;
    href: string;
  }>>([]);
  const [isLoadingMenu, setIsLoadingMenu] = React.useState(true);

  // Fetch user's services and build dynamic menu
  React.useEffect(() => {
    const loadUserServices = async () => {
      try {
        setIsLoadingMenu(true);
        const token = localStorage.getItem('cineartery_auth_token');
        
        if (!token) {
          console.log('❌ No auth token found');
          setIsLoadingMenu(false);
          return;
        }

        console.log('🔄 Fetching user profile for sidebar...');
        const response = await userProfileAPI.getProfile(token);
        
        console.log('📦 User profile response:', response);
        
        if (response.data && response.data.account_service) {
          console.log('✅ User services found:', response.data.account_service.length);
          console.log('📋 Services list:');
          response.data.account_service.forEach((service, index) => {
            console.log(`  ${index + 1}. "${service.name}" (ID: ${service.id})`);
          });
          
          const routes = getInventoryRoutesForServices(response.data.account_service);
          
          console.log('🗺️ Generated inventory routes:', routes.length);
          routes.forEach((route, index) => {
            console.log(`  ${index + 1}. ${route.label} -> ${route.href}`);
          });
          
          if (routes.length === 0) {
            console.warn('⚠️ No inventory routes generated! Check service names in serviceRouteMap');
          }
          
          setInventorySubmenu(routes);
        } else {
          console.warn('⚠️ No services found in user profile');
          console.log('Profile data structure:', response.data);
        }
      } catch (error) {
        console.error('❌ Error loading user services:', error);
      } finally {
        setIsLoadingMenu(false);
      }
    };

    loadUserServices();
  }, []);

  // Check if current path is within inventory submenu
  const isInventoryRoute = inventorySubmenu.some(item => 
    pathname.startsWith(item.href)
  );

  // Auto-open inventory if user is inside any inventory route
  React.useEffect(() => {
    if (isInventoryRoute) {
      setInventoryOpen(true);
    }
  }, [pathname, isInventoryRoute]);

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">CineArtery</h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          
          const isActive = item.href 
            ? pathname === item.href || (pathname.startsWith(item.href) && !isInventoryRoute)
            : false;
          
          const isInventoryActive = item.hasSubmenu && isInventoryRoute;

          return (
            <div key={item.id}>
              {item.hasSubmenu ? (
                <button
                  onClick={() => setInventoryOpen(!inventoryOpen)}
                  className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                    isInventoryActive
                      ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <svg
                    className={`w-4 h-4 flex-shrink-0 transition-transform ${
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
                  <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              )}

              {/* Inventory Submenu - Dynamic */}
              {item.id === "inventory" && inventoryOpen && (
                <div className="bg-gray-50 border-l-2 border-blue-200 ml-6">
                  {isLoadingMenu ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    </div>
                  ) : inventorySubmenu.length > 0 ? (
                    inventorySubmenu.map((subItem) => {
                      const isSubActive = pathname.startsWith(subItem.href);

                      return (
                        <Link
                          key={subItem.id}
                          href={subItem.href}
                          className={`w-full flex items-center px-6 py-2.5 text-sm transition-colors ${
                            isSubActive
                              ? "text-blue-600 font-medium bg-blue-100 border-r-2 border-blue-600"
                              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                          }`}
                        >
                          <span className="truncate">{subItem.label}</span>
                        </Link>
                      );
                    })
                  ) : (
                    <div className="px-6 py-2.5 text-xs text-gray-500">
                      No services configured
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom CTA */}
      <div className="p-6 border-t border-gray-200 flex-shrink-0">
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
