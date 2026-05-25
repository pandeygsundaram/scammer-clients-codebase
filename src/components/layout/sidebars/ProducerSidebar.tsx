"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import { handleSignOut } from "@/lib/auth/signOutServerAction";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Radio,
  Tv,
  Newspaper,
  BookOpen,
  Youtube,
  Package,
  MapPin,
  Car,
  Box,
  Film,
  Instagram,
  Bus,
  Image as ImageIcon,
  Building2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BudgetSubmenuPanel,
  SubmenuGroup,
  SubmenuLinkItem,
} from "@/components/layout/BudgetSubmenuPanel";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useLayoutStore } from "@/store/useLayoutStore";
import { motion } from "framer-motion";

interface SidebarProps {
  active?: string;
}

export default function ScriptSidebar({ active = "Dashboard" }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(() =>
    pathname.startsWith("/budget"),
  );
  const { sidebarExpanded, toggleSidebar } = useLayoutStore();

  useEffect(() => {
    if (pathname.startsWith("/budget")) {
      setBudgetOpen(true);
    } else {
      setBudgetOpen(false);
    }
  }, [pathname]);

  const { selectedMovie } = useAuditionStore();
  const movieId = selectedMovie?.movie?.id ?? (selectedMovie as any)?.id;

  const getMediaLink = (path: string) => {
    return movieId ? `/script/${movieId}${path}` : "#";
  };

  const isActive = (path: string) => {
    if (!path) return false;
    return pathname === path || pathname.startsWith(path + "/");
  };

  const menuItems = [
    { icon: "/icons/home.svg", label: "Overview", href: "/" },
    {
      icon: "/script/write.svg",
      label: "Script Writing",
      href: `/script/${movieId}`,
    },
    {
      icon: "/icons/breakdown.svg",
      label: "Breakdown",
      href: movieId ? `/breakdown/${movieId}` : "/",
    },
    {
      icon: "/icons/budget.svg",
      label: "Budget",
      href: "/budget",
      hasSubmenu: true,
    },
    { icon: "/icons/schedule.svg", label: "Schedule", href: "/schedule" },
    { icon: "/icons/audition.svg", label: "Audition", href: "/audition" },
  ];

  const pages = [
    { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar" },
    { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts" },
  ];

  const marketReacherGroups: SubmenuGroup[] = [
    {
      category: "Print Media",
      items: [
        {
          icon: Newspaper,
          label: "Newspaper",
          href: getMediaLink("/print-media/newspaper"),
        },
        {
          icon: BookOpen,
          label: "Magazines",
          href: getMediaLink("/print-media/magazines"),
        },
      ],
    },
    {
      category: "Broadcast Media",
      items: [
        {
          icon: Radio,
          label: "Radio",
          href: getMediaLink("/broadcast-media/radio-ad"),
        },
        { icon: Tv, label: "TV", href: getMediaLink("/broadcast-media/tv-ad") },
      ],
    },
    {
      category: "Web Portals",
      items: [
        {
          icon: Youtube,
          label: "Web Portals",
          href: getMediaLink("/web-portals"),
        },
      ],
    },
    {
      category: "Social Media",
      items: [
        {
          icon: Instagram,
          label: "Social Media",
          href: getMediaLink("/social-media"),
        },
      ],
    },
    {
      category: "Transmit Media",
      items: [
        {
          icon: Bus,
          label: "Transmission Media",
          href: getMediaLink("/transit-media"),
        },
      ],
    },
    {
      category: "Posters",
      items: [
        { icon: ImageIcon, label: "Posters", href: getMediaLink("/posters") },
      ],
    },
    {
      category: "Hoarding",
      items: [
        { icon: Building2, label: "Hoarding", href: getMediaLink("/hoarding") },
      ],
    },
    {
      category: "Public Presence",
      items: [
        {
          icon: Users,
          label: "Public Presence",
          href: getMediaLink("/public-presence"),
        },
      ],
    },
  ];

  const rentalItems: SubmenuLinkItem[] = [
    { icon: Package, label: "Equipment", href: "/rental/equipment" },
    { icon: Film, label: "Studio", href: "/rental/studio" },
    { icon: MapPin, label: "Location", href: "/rental/location" },
    { icon: Car, label: "Vehicles", href: "/rental/vehicles" },
    { icon: Box, label: "Props", href: "/rental/props" },
  ];

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: sidebarExpanded ? 216 : 80 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white flex flex-col h-screen fixed left-0 top-0 border-r border-gray-100 z-50 shadow-sm"
      >
        {/* Toggle Button - Chevron Icon */}
        <button
          onClick={toggleSidebar}
          className="absolute -right-3 top-14 w-6 h-6 cursor-pointer bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-all z-50 group border-2 border-white"
          title={sidebarExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {sidebarExpanded ? (
            <ChevronLeft size={14} className="transition-all" />
          ) : (
            <ChevronRight size={14} className="transition-all" />
          )}
        </button>

        <div className="flex flex-col flex-1 overflow-hidden">
          {/* LOGO */}
          <div
            className={`px-6 pt-6 pb-4 border-b border-gray-50 flex items-center transition-all ${sidebarExpanded ? "" : "px-4 justify-center"}`}
          >
            <Link href={"/"}>
              {sidebarExpanded ? (
                <Image
                  src="/mainlogo.svg"
                  alt="CineArtery Logo"
                  width={140}
                  height={40}
                  priority
                />
              ) : (
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center overflow-hidden border border-blue-100">
                  <Image src="/logo.svg" alt="Logo" width={24} height={24} />
                </div>
              )}
            </Link>
          </div>

          <nav className="flex-1 px-3 overflow-y-auto scrollbar-hide">
            <ul className="space-y-2 my-6">
              {menuItems.map((item) => {
                if (item.hideWhenBudgetOpen && budgetOpen) return null;
                const isItemActive = isActive(item.href);
                return (
                  <li key={item.label}>
                    <Link
                      onClick={() => {
                        if (item.label === "Budget") {
                          setBudgetOpen((prev) => !prev);
                        }
                      }}
                      href={item.href}
                      className={cn(
                        "text-sm flex items-center gap-3 px-3 py-3 rounded-xl transition-all relative group",
                        isItemActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                          : "text-gray-600 hover:bg-gray-50",
                        !sidebarExpanded && "justify-center",
                      )}
                    >
                      <Image
                        src={item.icon}
                        alt={item.label}
                        width={20}
                        height={20}
                        className={
                          isItemActive
                            ? "brightness-0 invert opacity-100"
                            : "opacity-70"
                        }
                      />
                      {sidebarExpanded && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="font-medium truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}

                      {!sidebarExpanded && (
                        <div className="absolute left-16 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-all z-50">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div
              className={`px-2 my-6 transition-all ${sidebarExpanded ? "" : "px-0 flex justify-center"}`}
            >
              <div className="h-px bg-gray-100 w-full" />
            </div>

            {/* === PAGES === */}
            <div className="mb-6">
              {sidebarExpanded && (
                <h4 className="text-[10px] font-bold mb-4 text-gray-400 uppercase tracking-widest px-3">
                  Pages
                </h4>
              )}
              <ul className="space-y-2">
                {pages.map((item) => {
                  const isItemActive = item.label === active;

                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={cn(
                          "text-sm flex items-center gap-3 px-3 py-3 rounded-xl transition-all relative group",
                          isItemActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                            : "text-gray-700 hover:bg-gray-50",
                          !sidebarExpanded && "justify-center",
                        )}
                      >
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={
                            isItemActive
                              ? "brightness-0 invert opacity-100"
                              : "opacity-70"
                          }
                        />
                        {sidebarExpanded && (
                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="font-medium truncate"
                          >
                            {item.label}
                          </motion.span>
                        )}

                        {!sidebarExpanded && (
                          <div className="absolute left-16 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-all z-50">
                            {item.label}
                          </div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </div>

        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowLogoutConfirm(false)}
            />
            <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
              <h3 className="text-lg font-semibold text-gray-900">
                Confirm Logout
              </h3>
              <p className="mt-2 text-gray-600 text-sm">
                Are you sure you want to logout of your session?
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-medium transition"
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
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 text-sm font-medium transition disabled:opacity-50"
                  disabled={signingOut}
                >
                  {signingOut ? "..." : "Log out"}
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.aside>

      <BudgetSubmenuPanel
        open={budgetOpen && sidebarExpanded}
        onClose={() => setBudgetOpen(false)}
        marketReacherGroups={marketReacherGroups}
        rentalItems={rentalItems}
        autoOpenMarketReacher={true}
        marketReacherLabel="Market Reacher"
      />
    </>
  );
}
