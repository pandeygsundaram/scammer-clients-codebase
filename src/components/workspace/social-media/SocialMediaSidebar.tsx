// components/marketing/SocialMediaSidebar.tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Wallet,
  Package,
  Settings,
  ChevronDown,
  Loader2,
  Calendar,
  MessageSquare,
} from "lucide-react";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";
import { useSubscriptionGuard } from "@/hooks/useSubscriptionGuard";

/* ─── Menu config ──────────────────────────────────────────────────────────── */

const menuItems = [
  { id: "overview",   label: "Overview",             icon: Home,    href: "/marketing/dashboard" },
  { id: "financials", label: "Financials & Payments", icon: Wallet,  href: "/marketing/financials" },
  { id: "inventory",  label: "Inventory",             icon: Package, hasSubmenu: true },
];

const pagesItems = [
  { id: "calendar", label: "Calendar", icon: Calendar,      href: "/marketing/calendar" },
  { id: "settings", label: "Settings", icon: Settings,      href: "/marketing/settings" },
  { id: "messages", label: "Messages", icon: MessageSquare, href: "/marketing/messages" },
];

/* ─── Component ────────────────────────────────────────────────────────────── */

export function SocialMediaSidebar() {
  const pathname = usePathname();

  // ── Subscription guard ────────────────────────────────────────────────────
  // Runs once per browser session. If the trial/subscription has expired,
  // updates the JWT and redirects to pricing immediately.
  useSubscriptionGuard();

  const [inventoryOpen, setInventoryOpen] = React.useState(false);
  const [inventorySubmenu, setInventorySubmenu] = React.useState<
    Array<{ id: string; label: string; href: string }>
  >([]);
  const [isLoadingMenu, setIsLoadingMenu] = React.useState(true);

  // ── Fetch user services and build the dynamic submenu ────────────────────
  const loadUserServices = React.useCallback(async () => {
    try {
      setIsLoadingMenu(true);
      const token = localStorage.getItem('cineartery_auth_token');
      if (!token) {
        setIsLoadingMenu(false);
        return;
      }

      const response = await userProfileAPI.getProfile(token);

      if (response.data?.account_service) {
        const routes = getInventoryRoutesForServices(response.data.account_service);
        setInventorySubmenu(routes);
      } else {
        setInventorySubmenu([]);
      }
    } catch (error) {
      console.error('Error loading user services for sidebar:', error);
      setInventorySubmenu([]);
    } finally {
      setIsLoadingMenu(false);
    }
  }, []);

  // Initial load
  React.useEffect(() => { void loadUserServices(); }, [loadUserServices]);

  // ── Listen for inventory changes from InventoryTab ───────────────────────
  // InventoryTab fires "inventory:changed" with detail.activeServiceNames — the
  // names of services that are currently ACTIVE (toggled on). We use this to
  // update the sidebar immediately without an extra API round-trip.
  //
  // This means:
  //  • Toggle OFF  → service disappears from sidebar instantly
  //  • Toggle ON   → service reappears in sidebar instantly
  //  • Add         → appears in sidebar (if active)
  //  • Delete      → disappears from sidebar instantly
  React.useEffect(() => {
    const handleInventoryChanged = (e: Event) => {
      const event = e as CustomEvent<{ activeServiceNames: string[] }>;
      const activeNames = event.detail?.activeServiceNames;

      if (Array.isArray(activeNames)) {
        // Build sidebar routes from only the active service names
        const fakeServices = activeNames.map((name, i) => ({ id: String(i), name }));
        const routes = getInventoryRoutesForServices(fakeServices);
        setInventorySubmenu(routes);
      } else {
        // Fallback: re-fetch if no payload
        void loadUserServices();
      }
    };
    window.addEventListener('inventory:changed', handleInventoryChanged);
    return () => window.removeEventListener('inventory:changed', handleInventoryChanged);
  }, [loadUserServices]);

  // ── Auto-open inventory section if current route is inside it ────────────
  const isInventoryRoute = inventorySubmenu.some(item => pathname.startsWith(item.href));

  React.useEffect(() => {
    if (isInventoryRoute) setInventoryOpen(true);
  }, [pathname, isInventoryRoute]);

  return (
    <aside className="w-60 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="h-[54px] flex items-center justify-center px-5">
        <div className="flex items-center gap-2.5">
          <img
            src="/cineartery-logo.svg"
            alt="CineArtery"
            className="h-[34px] w-[124.8px] object-contain"
            onError={e => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.nextElementSibling as HTMLElement | null;
              if (fallback) fallback.classList.remove('hidden');
            }}
          />
          <div className="hidden text-[20px] font-extrabold">
            <span className="text-[#4880FF]">Cine</span>
            <span className="text-[#202224] dark:text-white">Artery</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = item.href
              ? pathname === item.href || (pathname.startsWith(item.href) && !isInventoryRoute)
              : false;
            const isInventoryActive = item.id === 'inventory' && isInventoryRoute;
            const isSectionActive = isActive || isInventoryActive;

            return (
              <div key={item.id}>
                {item.hasSubmenu ? (
                  <button
                    onClick={() => setInventoryOpen(prev => !prev)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isSectionActive
                        ? 'bg-[#3d6fe6] text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                    <span className="flex-1 text-left text-[13px]">{item.label}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${inventoryOpen ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <Link
                    href={item.href!}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-[#3d6fe6] text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                    <span className="text-[13px]">{item.label}</span>
                  </Link>
                )}

                {/* Dynamic inventory submenu */}
                {item.id === 'inventory' && inventoryOpen && (
                  <div className="mt-1 ml-3 space-y-0.5 border-l-2 border-gray-200 pl-2">
                    {isLoadingMenu ? (
                      <div className="flex items-center justify-center py-3">
                        <Loader2 className="w-4 h-4 animate-spin text-[#3d6fe6]" />
                      </div>
                    ) : inventorySubmenu.length > 0 ? (
                      inventorySubmenu.map(subItem => {
                        const isSubActive = pathname.startsWith(subItem.href);
                        return (
                          <Link
                            key={subItem.id}
                            href={subItem.href}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                              isSubActive
                                ? 'bg-blue-50 text-[#3d6fe6] border-l-2 border-[#3d6fe6] -ml-[2px] pl-[10px]'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                              isSubActive ? 'bg-[#3d6fe6]' : 'bg-gray-400'
                            }`} />
                            <span className="truncate">{subItem.label}</span>
                          </Link>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-[11px] text-gray-500 font-medium">
                        No services configured
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Pages section */}
        <div className="mt-6">
          <div className="px-3 mb-2">
            <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">PAGES</h3>
          </div>
          <div className="space-y-1">
            {pagesItems.map(item => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#3d6fe6] text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                  <span className="text-[13px]">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom CTA */}
      <div className="px-[21.75px] mb-[20px]">
        <div className="w-[198.5px] h-[216px] relative rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#4880FF] to-[#3d6fe6]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-[39.2px] py-[26.27px]">
            <div className="w-[40px] h-[40px] rounded-[13.34px] bg-white/20 flex items-center justify-center mb-[6.7px]">
              <div className="w-[24px] h-[24px] rounded-full bg-white/30 flex items-center justify-center">
                <div className="w-[14px] h-[14px] rounded-full bg-white" />
              </div>
            </div>
            <div className="text-[16.68px] font-semibold text-white leading-[26.69px] text-center mb-[6.7px]">
              CineArtery
            </div>
            <div className="text-[10.01px] font-medium text-white/80 leading-[13.34px] text-center mb-[25px]">
              Get access to all features on tetumbas
            </div>
            <button className="w-[113.4px] h-[33.4px] bg-white rounded-[6.67px] flex items-center justify-center">
              <span className="text-[13.34px] font-semibold text-[#4880FF] leading-[20.02px]">Get Pro</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}