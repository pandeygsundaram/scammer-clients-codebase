// shared/components/sidebars/ProducerSidebar.tsx
"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Radio, Tv, Newspaper, BookOpen, Youtube,
  Package, MapPin, Car, Box, Film, Instagram,
  Bus, Image as ImageIcon, Building2, Users,
} from "lucide-react";
import {
  BudgetSubmenuPanel,
  SubmenuGroup,
  SubmenuLinkItem,
} from "@/components/layout/BudgetSubmenuPanel";
import { useAppSelector } from "@/shared/store/hooks";

interface SidebarProps {
  active?: string;
  disableSubmenu?: boolean;
}

export default function ScriptSidebar({
  active = "Dashboard",
  disableSubmenu = false,
}: SidebarProps) {
  const router   = useRouter();
  const pathname = usePathname();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut,        setSigningOut]        = useState(false);
  const [budgetOpen,        setBudgetOpen]        = useState(false);

  const movieId = useAppSelector(
    (state) =>
      state.audition?.selectedMovie?.movie?.id ??
      state.audition?.selectedMovie?.id,
  );

  const getMediaLink = (path: string) =>
    movieId ? `/script/${movieId}${path}` : "#";

  const isActive = (path: string) => {
    if (!path || path === "#") return false;
    return pathname === path || pathname.startsWith(path + "/");
  };

  const isBudgetActive = () =>
    pathname.startsWith("/budget")          ||
    pathname.includes("/print-media")       ||
    pathname.includes("/broadcast-media")   ||
    pathname.includes("/web-portals")       ||
    pathname.includes("/social-media")      ||
    pathname.includes("/transit-media")     ||
    pathname.includes("/posters")           ||
    pathname.includes("/hoarding")          ||
    pathname.includes("/public-presence");

  // Auto-open ONLY on /budget page — skipped when disableSubmenu=true
  useEffect(() => {
    if (!disableSubmenu && pathname === "/budget") {
      setBudgetOpen(true);
    }
  }, [pathname, disableSubmenu]);

  // Listen for toggle event from TopBar — skipped when disableSubmenu=true
  useEffect(() => {
    if (disableSubmenu) return;
    const handler = () => {
      if (window.location.pathname.startsWith('/budget')) {
        setBudgetOpen(prev => !prev);
      }
    };
    window.addEventListener('toggle-budget-submenu', handler);
    return () => window.removeEventListener('toggle-budget-submenu', handler);
  }, [disableSubmenu]);

  const menuItems = [
    { icon: "/icons/home.svg",      label: "Overview",       href: "/" },
    { icon: "/icons/write.svg",     label: "Script Writing", href: `/script/${movieId}` },
    { icon: "/icons/breakdown.svg", label: "Breakdown",      href: `/breakdown/${movieId}` },
    { icon: "/icons/budget.svg",    label: "Budget",         href: "/budget", hasSubmenu: true },
    { icon: "/icons/schedule.svg",  label: "Schedule",       href: "/agreements" },
    { icon: "/icons/audition.svg",  label: "Audition",       href: "/audition" },
  ];

  const pages = [
    { icon: "/icons/cal.svg",     label: "Calendar", href: "/calendar" },
    { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts" },
  ];

  const marketReacherGroups: SubmenuGroup[] = [
    {
      category: "Print Media",
      items: [
        { icon: Newspaper, label: "Newspaper", href: "/budget/print-media/newspaper" },
        { icon: BookOpen,  label: "Magazines", href: "/budget/print-media/magazines" },
      ],
    },
    {
      category: "Broadcast Media",
      items: [
        { icon: Radio, label: "Radio", href: "/budget/broadcast-media/radio-ad" },
        { icon: Tv,    label: "TV",    href: "/budget/broadcast-media/tv-ad" },
      ],
    },
    {
      category: "Web Portals",
      items: [
        { icon: Youtube, label: "Web Portals", href: "/budget/web-portals" },
      ],
    },
    {
      category: "Social Media",
      items: [
        { icon: Instagram, label: "Social Media", href: "/budget/social-media" },
      ],
    },
    {
      category: "Transmit Media",
      items: [
        { icon: Bus, label: "Transmission Media", href: "/budget/transit-media" },
      ],
    },
    {
      category: "Posters",
      items: [
        { icon: ImageIcon, label: "Posters", href: "/budget/posters" },
      ],
    },
    {
      category: "Hoarding",
      items: [
        { icon: Building2, label: "Hoarding", href: "/budget/hoarding" },
      ],
    },
    {
      category: "Public Presence",
      items: [
        { icon: Users, label: "Public Presence", href: "/budget/public-presence" },
      ],
    },
  ];

  const rentalItems: SubmenuLinkItem[] = [
    { icon: Package, label: "Equipment", href: "/rental/equipment" },
    { icon: Film,    label: "Studio",    href: "/rental/studio" },
    { icon: MapPin,  label: "Location",  href: "/rental/location" },
    { icon: Car,     label: "Vehicles",  href: "/rental/vehicles" },
    { icon: Box,     label: "Props",     href: "/rental/props" },
  ];

  return (
    <>
      <aside className="w-[220px] bg-white flex flex-col h-screen fixed left-0 top-0 border-r border-gray-100 z-50">

        {/* Logo */}
        <div className="flex flex-col">
          <div className="px-6 pt-6 pb-4 border-b border-gray-100">
            <Link href="/">
              <div className="text-xl font-bold">
                <span className="text-blue-600">Cine</span>
                <span className="text-gray-800">Artery</span>
              </div>
            </Link>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-4 overflow-y-auto scrollbar-hide">
            <ul className="space-y-1 my-4">
              {menuItems.map((item) => {
                const isItemActive = isActive(item.href);
                return (
                  <li key={item.label}>
                    {item.label === "Budget" ? (
                      <Link
                        href={item.href}
                        onClick={(e) => {
                          // On script pages (disableSubmenu=true): just navigate, no submenu
                          if (disableSubmenu) return;
                          if (isBudgetActive()) {
                            e.preventDefault();
                          }
                          setBudgetOpen((prev) => !prev);
                        }}
                        className={cn(
                          "text-sm flex items-center gap-3 p-2.5 rounded-lg transition-colors relative",
                          isBudgetActive()
                            ? "bg-blue-100 text-blue-600 font-medium"
                            : "text-gray-700 hover:bg-blue-50",
                        )}
                      >
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={isBudgetActive() ? "opacity-100" : "opacity-70"}
                        />
                        <span>{item.label}</span>
                        {/* Hide chevron on pages where submenu is disabled */}
                        {!disableSubmenu && (
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 ml-auto transition-transform",
                              budgetOpen && "rotate-180",
                            )}
                          />
                        )}
                      </Link>
                    ) : (
                      <Link
                        href={item.href}
                        className={cn(
                          "text-sm flex items-center gap-3 p-2.5 rounded-lg transition-colors",
                          isItemActive
                            ? "bg-blue-100 text-blue-600 font-medium"
                            : "text-gray-700 hover:bg-blue-50",
                        )}
                      >
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={isItemActive ? "opacity-100" : "opacity-70"}
                        />
                        <span>{item.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>

            <hr className="border-gray-200 my-4" />

            {/* Pages */}
            <div className="mb-4">
              <h4 className="text-[11px] font-semibold mb-2 text-gray-500 uppercase tracking-wide px-2">
                Pages
              </h4>
              <ul className="space-y-1">
                {pages.map((item) => {
                  const isItemActive = item.label === active;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={cn(
                          "text-sm flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors",
                          isItemActive
                            ? "bg-blue-100 text-blue-600 font-medium"
                            : "text-gray-700 hover:bg-blue-50",
                        )}
                      >
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={isItemActive ? "opacity-100" : "opacity-70"}
                        />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </div>

        {/* Bottom promo card */}
        <div className="px-2 pb-2 m-3 mt-auto">
          <div
            className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center"
            style={{
              backgroundImage: "url('/bg.svg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
            <div className="relative z-10 flex flex-col items-center space-y-1">
              <div className="bg-white/20 rounded-2xl p-3">
                <Image src="/logo.svg" alt="CineArtery Logo" width={24} height={24} />
              </div>
              <h2 className="text-white font-semibold">CineArtery</h2>
              <p className="text-blue-100 text-xs leading-tight">
                Get access to all features on CineArtery
              </p>
              <button
                onClick={() => router.push("/pricing")}
                className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition"
              >
                Get Pro
              </button>
            </div>
          </div>
        </div>

        {/* Logout confirm modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowLogoutConfirm(false)}
            />
            <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <h3 className="text-lg font-semibold">Confirm Logout</h3>
              <p className="mt-3 text-gray-600">Are you sure you want to logout?</p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      setSigningOut(true);
                      await handleSignOut();
                    } catch (err) {
                      console.error("Sign out failed", err);
                      setSigningOut(false);
                      setShowLogoutConfirm(false);
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 cursor-pointer"
                  disabled={signingOut}
                >
                  {signingOut ? "Logging out..." : "Log out"}
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Budget Submenu Panel — not rendered when disableSubmenu=true */}
      {!disableSubmenu && (
        <BudgetSubmenuPanel
          open={budgetOpen}
          onClose={() => setBudgetOpen(false)}
          marketReacherGroups={marketReacherGroups}
          rentalItems={rentalItems}
          autoOpenMarketReacher={true}
          marketReacherLabel="Market Reacher"
        />
      )}
    </>
  );
}