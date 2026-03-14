"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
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
import {
  BudgetSubmenuPanel,
  SubmenuGroup,
  SubmenuLinkItem,
} from "@/components/layout/BudgetSubmenuPanel";
import { useAppSelector } from "@/shared/store/hooks";

interface SidebarProps {
  active?: string;
  // movieId?: string;
}

export default function ScriptSidebar({
  active = "Dashboard",
  // movieId,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  // const movieIdFromUrl = pathname.match(/^\/[^/]+\/([^/]+)/)?.[1];

  const movieId =
    useAppSelector((state) => state.audition?.selectedMovie.id) ??
    useAppSelector((state) => state.audition?.selectedMovie?.movie?.id);

  const getMediaLink = (path: string) => {
    return movieId ? `/script/${movieId}${path}` : "#";
  };

  const isActive = (path: string) => {
    if (!path) return false;
    return pathname === path || pathname.startsWith(path + "/");
  };

  const isBudgetActive = () => {
    return (
      pathname.includes("/print-media") ||
      pathname.includes("/broadcast-media") ||
      pathname.includes("/web-portals") ||
      pathname.includes("/social-media") ||
      pathname.includes("/transit-media") ||
      pathname.includes("/posters") ||
      pathname.includes("/hoarding") ||
      pathname.includes("/public-presence")
    );
  };

  const menuItems = [
    { icon: "/icons/home.svg", label: "Overview", href: "/" },
    {
      icon: "/icons/write.svg",
      label: "Script Writing",
      href: `/script/${movieId}`,
    },
    {
      icon: "/icons/breakdown.svg",
      label: "Breakdown",
      href: `/breakdown/${movieId}`,
    },
    {
      icon: "/icons/budget.svg",
      label: "Budget",
      href: getMediaLink("/broadcast-media/radio-ad"),
      hasSubmenu: true,
    },
    { icon: "/icons/schedule.svg", label: "Schedule", href: "/agreements" },
    { icon: "/icons/audition.svg", label: "Audition", href: "/audition" },
  ];

  const pages = [
    // { icon: "/icons/audition.svg", label: "Audition", href: "/audition" },
    { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar" },
    { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts" },
  ];

  // Build dynamic submenus for BudgetSubmenuPanel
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

  const castAndCrewItems = [
    { label: "Direction Dept", href: "/cast-crew/direction" },
    { label: "Artist Dept", href: "/cast-crew/artist" },
    { label: "Camera Dept", href: "/cast-crew/camera" },
    { label: "Writer Dept", href: "/cast-crew/writer" },
    { label: "Choreographer Dept", href: "/cast-crew/choreographer" },
    { label: "Styling Dept", href: "/cast-crew/styling" },
    { label: "Production Dept", href: "/cast-crew/production" },
    { label: "Art Dept", href: "/cast-crew/art" },
    { label: "Editor Dept", href: "/cast-crew/editor" },
  ];

  return (
    <>
      {/* Main Sidebar - REDUCED WIDTH FROM w-64 (256px) TO w-[220px] */}
      <aside className="w-[220px] bg-white flex flex-col h-screen fixed left-0 top-0 border-r border-gray-100 z-50">
        {/* === TOP SECTION === */}
        <div className="flex flex-col">
          <div className="px-6 pt-6 pb-4 border-b border-gray-100">
            <Link href={"/"}>
              <div className="text-xl font-bold">
                <span className="text-blue-600">Cine</span>
                <span className="text-gray-800">Artery</span>
              </div>
            </Link>
          </div>

          {/* === MENU === */}
          <nav className="flex-1 px-4 overflow-y-auto scrollbar-hide">
            <ul className="space-y-1 my-4">
              {menuItems.map((item) => {
                const isItemActive =
                  isActive(item.href) ||
                  (item.label === "Budget" && isBudgetActive());

                if (item.label === "Budget") {
                  return (
                    <li key={item.label}>
                      <button
                        onClick={() => setBudgetOpen(!budgetOpen)}
                        className={cn(
                          "text-sm w-full flex items-center justify-between gap-3 p-2.5 rounded-lg cursor-pointer transition-colors",
                          isBudgetActive()
                            ? "bg-blue-100 text-blue-600 font-medium"
                            : "text-gray-700 hover:bg-blue-50",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Image
                            src={item.icon}
                            alt={item.label}
                            width={20}
                            height={20}
                            className={`${isBudgetActive() ? "opacity-100" : "opacity-70"} filter brightness-30`}
                            unoptimized
                          />
                          <span>{item.label}</span>
                        </div>
                        <ChevronDown
                          className={cn(
                            "w-4 h-4 transition-transform",
                            budgetOpen && "rotate-180",
                          )}
                        />
                      </button>
                    </li>
                  );
                }

                return (
                  <li key={item.label}>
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
                  </li>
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
                            : "text-gray-700 hover:bg-blue-50",
                        )}
                      >
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={
                            isItemActive ? "opacity-100" : "opacity-70"
                          }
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
                <Image
                  src="/logo.svg"
                  alt="CineArtery Logo"
                  width={24}
                  height={24}
                />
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
              <p className="mt-3 text-gray-600">
                Are you sure you want to logout?
              </p>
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

      {/* Budget Submenu Panel - Using BudgetSubmenuPanel Component */}
      <BudgetSubmenuPanel
        open={budgetOpen}
        onClose={() => setBudgetOpen(false)}
        marketReacherGroups={marketReacherGroups}
        rentalItems={rentalItems}
        castAndCrewItems={castAndCrewItems}
        autoOpenMarketReacher={true}
        marketReacherLabel="Market Reacher"
      />
    </>
  );
}
