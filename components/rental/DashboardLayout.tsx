"use client";

import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";

import {
  LayoutDashboard,
  CalendarDays,
  ShoppingCart,
  CreditCard,
  FileText,
  Package,
  MessageSquare,
  Settings,
  Menu,
  X,
  MapPin,
  Camera,
  Video,
  Truck,
  Clapperboard,
  Shirt,
  Boxes,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { TopBar } from "./TopBar";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

const navGroups = [
  {
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "orders", label: "Orders & Booking", icon: ShoppingCart },
      { id: "financials", label: "Financial & Payment", icon: CreditCard },
      { id: "agreements", label: "Agreements", icon: FileText },
      { id: "packages", label: "Packages", icon: Package },
      { id: "bundles", label: "Bundles", icon: Boxes },
    ],
  },
  {
    label: "Inventory",
    items: [
      { id: "inventory-studios", label: "Studios", icon: Video },
      { id: "inventory-equipment", label: "Equipments", icon: Camera },
      { id: "inventory-vehicles", label: "Vehicles", icon: Truck },
      { id: "inventory-locations", label: "Locations", icon: MapPin },
      { id: "inventory-props", label: "Props", icon: Clapperboard },
      { id: "inventory-costumes", label: "Costumes", icon: Shirt },
    ],
  },
  {
    items: [
      { id: "messages", label: "Message", icon: MessageSquare },
      { id: "calendar", label: "Calendar & Schedule", icon: CalendarDays },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const SidebarContent = ({
  activePage,
  setActivePage,
  setIsMobileMenuOpen,
}: {
  activePage: string;
  setActivePage: (page: string) => void;
  setIsMobileMenuOpen?: (open: boolean) => void;
}) => {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-5 border-b border-zinc-100">
        <Image
          src="cinearetery-logo.svg"
          alt="CineArtery"
          width={120}
          height={40}
        />
      </div>

      <div className="flex-1 overflow-hidden py-3 px-3 space-y-1.5">
        {navGroups.map((group, index) => (
          <div key={index}>
            {index > 0 && <div className="border-t border-zinc-100 my-1.5" />}

            {group.label && (
              <div className="px-2.5 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                {group.label}
              </div>
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActivePage(item.id);
                      if (setIsMobileMenuOpen) setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[14px] font-medium transition-all",
                      isActive
                        ? "bg-[#007FFF]/10 text-[#007FFF]"
                        : "text-zinc-700 hover:bg-zinc-100",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-[#007FFF]" : "text-zinc-400",
                      )}
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-zinc-100">
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-50 border border-zinc-100">
          <div className="h-8 w-8 rounded-full bg-[#007FFF]/10 flex items-center justify-center">
            <span className="text-[#007FFF] text-xs font-medium">JD</span>
          </div>

          <div className="flex-1 overflow-hidden">
            <p className="text-[13px] font-semibold truncate">John Doe</p>
            <p className="text-[11px] text-zinc-500 truncate">
              john@overview.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export function DashboardLayout({
  children,
  activePage,
  setActivePage,
}: DashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 text-zinc-900">
      {/* Mobile Button */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[216px] border-r border-zinc-200 bg-white">
        <SidebarContent activePage={activePage} setActivePage={setActivePage} />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.aside
            initial={{ x: -216 }}
            animate={{ x: 0 }}
            exit={{ x: -216 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 left-0 z-40 w-[216px] bg-white border-r"
          >
            <SidebarContent
              activePage={activePage}
              setActivePage={setActivePage}
              setIsMobileMenuOpen={setIsMobileMenuOpen}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col">
        <div className="sticky top-0 z-20">
          <TopBar activePage={activePage} />
        </div>

        <motion.div
          initial={hasMountedRef.current ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="container mx-auto p-6 lg:p-8 max-w-7xl flex-1"
        >
          {children}
        </motion.div>
      </main>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
