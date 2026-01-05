"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  Plus,
  Radio,
  Tv,
  Newspaper,
  BookOpen,
  Youtube,
  Package,
  MapPin,
  Car,
  Box,
  FileText,
  Film,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  active?: string;
  movieId?: string;
}

const filterItems = [
  { icon: Package, label: 'Pre Builder', hasSubmenu: true },
  { icon: Package, label: 'Post Builder', hasSubmenu: true },
  { icon: Film, label: 'Rental', hasSubmenu: true },
  { icon: FileText, label: 'Documentation', hasSubmenu: true },
  { icon: MapPin, label: 'Market Reacher', hasSubmenu: true, isMarketReacher: true },
];

const rentalSubmenu = [
  { icon: Package, label: 'Equipment', href: '/rental/equipment' },
  { icon: Film, label: 'Studio', href: '/rental/studio' },
  { icon: MapPin, label: 'Location', href: '/rental/location' },
  { icon: Car, label: 'Vehicles', href: '/rental/vehicles' },
  { icon: Box, label: 'Props', href: '/rental/props' },
];

export default function ScriptSidebar({ active = "Dashboard", movieId }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});

  const getMediaLink = (path: string) => {
    return movieId ? `/script/${movieId}${path}` : path;
  };

  const isActive = (path: string) => pathname === path;

  const isBudgetActive = () => {
    return pathname.includes('/print-media') || 
           pathname.includes('/broadcast-media') || 
           pathname.includes('/web-portals');
  };

  const toggleFilter = (label: string) => {
    setOpenFilters(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const menuItems = [
    { icon: "/icons/home.svg", label: "Overview", href: "/" },
    { icon: "/script/write.svg", label: "Script Writing", href: "/movies" },
    { icon: "/icons/breakdown.svg", label: "Breakdown", href: `/breakdown/${movieId}` },
    { icon: "/icons/budget.svg", label: "Budget", href: getMediaLink("/broadcast-media/radio-ad"), hasSubmenu: true },
    { icon: "/icons/schedule.svg", label: "Schedule", href: "/agreements" },
  ];

  const pages = [
    { icon: "/icons/audition.svg", label: "Audition", href: "/audition" },
    { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar" },
    { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts" },
  ];

  // Build dynamic submenus
  const printMediaSubmenu = {
    category: 'Print Media',
    items: [
      { icon: Newspaper, label: 'Newspaper', href: getMediaLink('/print-media/newspaper') },
      { icon: BookOpen, label: 'Magazines', href: getMediaLink('/print-media/magazines') },
    ]
  };

  const broadcastMediaSubmenu = {
    category: 'Broadcast Media',
    items: [
      { icon: Radio, label: 'Radio', href: getMediaLink('/broadcast-media/radio-ad') },
      { icon: Tv, label: 'TV', href: getMediaLink('/broadcast-media/tv-ad') },
    ]
  };

  const ottStreamingSubmenu = {
    category: 'Web Portals',
    items: [
      { icon: Youtube, label: 'Web Portals', href: getMediaLink('/web-portals') },
    ]
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col justify-center items-center border-r border-gray-100 z-40">
      {/* === TOP SECTION === */}
      <div className="flex flex-col">
        <div className="px-6 pt-6 pb-4">
          <Link href={"/"}>
             <Image src="/mainlogo.svg" alt="CineArtery Logo" width={140} height={40} />
            
            </Link>
        </div>

        {/* === MENU === */}
        <nav className="flex-1 px-4">
          <ul className="space-y-1 mb-8">
            {menuItems.map((item) => {
              const isActive = item.label === active;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${isActive
                    ? "bg-blue-100 text-blue-600 font-medium"
                    : "text-gray-700 hover:bg-blue-50"
                    }`}
                >
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                    <Image
                      src={item.icon}
                      alt={item.label}
                      width={20}
                      height={20}
                      className={`${isActive ? "opacity-100" : "opacity-70"} transition-transform`}
                      unoptimized
                    />
                  </div>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </ul>

          <hr className="border-gray-200 my-4" />

          {/* === PAGES === */}
          <div>
            <h4 className="text-sm font-semibold mb-2 text-gray-500 uppercase tracking-wide px-2">
              Pages
            </h4>
            <ul className="space-y-1">
              {pages.map((item) => {
                const isActive = item.label === active;

                if (item.label === "Logout") {
                  return (
                    <button
                      key={item.label}
                      onClick={() => setShowLogoutConfirm(true)}
                      className={`text-sm w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${isActive
                        ? "bg-blue-100 text-blue-600 font-medium"
                        : "text-gray-700 hover:bg-blue-50"
                        }`}
                    >
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={`${isActive ? "opacity-100" : "opacity-70"} transition-transform`}
                        />
                      </div>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.label}
                    href={`/${item.label.toLowerCase()}`}
                    className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${isActive
                      ? "bg-blue-100 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-blue-50"
                      }`}
                  >
                    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                      <Image
                        src={item.icon}
                        alt={item.label}
                        width={20}
                        height={20}
                        className={`${isActive ? "opacity-100" : "opacity-70"} transition-transform`}
                      />
                    </div>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </ul>

            <hr className="border-gray-200 my-4" />

            {/* === PAGES === */}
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
                            : "text-gray-700 hover:bg-blue-50"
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

        {/* === BOTTOM CARD === */}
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

        {/* === LOGOUT CONFIRM === */}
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

      {/* Expanded Side Panel - Budget Submenu - FIXED Z-INDEX */}
      <AnimatePresence mode="sync">
        {budgetOpen && (
          <motion.div
            className="fixed left-64 top-0 bottom-0 w-[260px] bg-white border-r border-gray-200 z-40 shadow-lg overflow-hidden"
            initial={{ x: -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -260, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="h-full overflow-y-auto scrollbar-hide p-4 pt-6">
              {/* Close Button */}
              <div className="flex justify-end mb-3">
                <motion.button
                  onClick={() => setBudgetOpen(false)}
                  className="w-9 h-9 bg-gray-100 border border-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                  <ChevronLeft className="w-4 h-4 text-gray-600 -ml-2" />
                </motion.button>
              </div>

              {/* All Department Button */}
              <div className="mb-5">
                <button className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                  All Department (50)
                </button>
              </div>

              {/* Budget Lists */}
              <div className="mb-5">
                <div className="text-xs font-semibold text-gray-800 mb-2 px-1">Budget Lists</div>
                <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors mb-2">
                  <span className="text-sm text-gray-800 font-medium">Lists Name 1</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
                </button>
                
                <button className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700 px-3 mt-2">
                  <Plus className="w-4 h-4" />
                  Add Budget List
                </button>
              </div>

              {/* Filter by */}
              <div>
                <div className="text-xs font-semibold text-gray-800 mb-2 px-1">Filter by</div>
                <div className="space-y-1.5">
                  {filterItems.map((item) => (
                    <div key={item.label}>
                      <button
                        onClick={() => toggleFilter(item.label)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <span className="text-sm text-gray-800 font-medium flex items-center gap-2.5">
                          <item.icon className="w-4 h-4 text-gray-600" />
                          {item.label}
                        </span>
                        <ChevronDown className={cn(
                          "w-3.5 h-3.5 text-gray-600 transition-transform duration-200",
                          openFilters[item.label] && "rotate-180"
                        )} />
                      </button>

                      {/* Submenu */}
                      <AnimatePresence>
                        {openFilters[item.label] && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="ml-2 mt-1.5 pl-4 border-l-2 border-gray-200">
                              {item.isMarketReacher ? (
                                <div className="space-y-3 py-1.5">
                                  {/* Print Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                                      {printMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {printMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          onClick={() => setBudgetOpen(false)}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-blue-600 hover:bg-blue-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Broadcast Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                                      {broadcastMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {broadcastMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          onClick={() => setBudgetOpen(false)}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-blue-600 hover:bg-blue-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Web Portals */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                                      {ottStreamingSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {ottStreamingSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          onClick={() => setBudgetOpen(false)}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-blue-600 hover:bg-blue-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ) : item.label === 'Rental' ? (
                                <div className="space-y-1 py-1.5">
                                  {rentalSubmenu.map((sub) => (
                                    <Link
                                      key={sub.href}
                                      href={sub.href}
                                      onClick={() => setBudgetOpen(false)}
                                      className={cn(
                                        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                        isActive(sub.href)
                                          ? "text-blue-600 bg-blue-100 font-medium"
                                          : "text-gray-600 hover:bg-gray-100"
                                      )}
                                    >
                                      <sub.icon className="w-3.5 h-3.5" />
                                      {sub.label}
                                    </Link>
                                  ))}
                                </div>
                              ) : (
                                <div className="py-2 px-3 text-sm text-gray-500">
                                  No items available
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}