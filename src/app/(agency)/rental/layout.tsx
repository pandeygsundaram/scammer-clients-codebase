"use client";

import { useBreakpoint } from "@/hooks/agency/rental";
import { useEffect, useRef, useState, ReactNode } from "react";
import { RentalSidebar } from "@/components/layout/agency/rental/RentalSidebar";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { RentalTopBar } from "@/components/layout/agency/rental/RentalTopBar";
import { cn } from "@/lib/utils";
import { bottomTabItems } from "@/features/rental/studio/config/rental";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function RentalLayout({ children }: DashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hasMountedRef = useRef(false);
  const bp = useBreakpoint();
  const isMobile = bp === "xs" || bp === "sm";
  const isTablet = bp === "md";
  const isWide = bp === "2xl";
  const [activePage, setActivePage] = useState("inventory-studios");

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  // Close drawer on breakpoint change to desktop
  useEffect(() => {
    if (!isMobile) setIsMobileMenuOpen(false);
  }, [isMobile]);

  // Sidebar width based on breakpoint
  const sidebarWidth = isTablet ? 48 : isWide ? 220 : 200;

  return (
    <div
      className="flex h-screen overflow-hidden bg-zinc-50 text-zinc-900"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ─── Desktop Sidebar (MD+) ─────────────────────── */}
      {!isMobile && (
        <aside
          className="hidden md:block border-r border-zinc-200 bg-white shadow-sm shrink-0"
          style={{ width: sidebarWidth }}
        >
          <RentalSidebar
            activePage={activePage}
            setActivePage={setActivePage}
            collapsed={isTablet}
          />
        </aside>
      )}

      {/* ─── Mobile Drawer Overlay (XS/SM) ─────────────── */}
      <AnimatePresence>
        {isMobileMenuOpen && isMobile && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-2xl md:hidden"
            >
              <div className="absolute top-3 right-3 z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="h-8 w-8 rounded-full hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <RentalSidebar
                activePage={activePage}
                setActivePage={setActivePage}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ─── Main Content ──────────────────────────────── */}
      <main
        className={cn(
          "flex-1 overflow-y-auto flex flex-col min-w-0",
          isMobile && "pb-16",
        )}
      >
        <div className="sticky top-0 z-20">
          <RentalTopBar
            activePage={activePage}
            onHamburgerClick={() => setIsMobileMenuOpen(true)}
            isMobile={isMobile}
          />
        </div>
        <motion.div
          initial={hasMountedRef.current ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={cn(
            "flex-1 w-full",
            // Responsive padding: XS 16px, SM 20px, MD 24px, LG 32px, XL+ 40px
            "px-4 sm:px-5 md:px-6 lg:px-8 xl:px-10",
            "py-4 sm:py-5 md:py-6",
          )}
        >
          {children}
        </motion.div>
      </main>

      {/* ─── Mobile Bottom Tab Bar (XS/SM only) ────────── */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-zinc-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:hidden">
          <div className="flex items-center justify-around h-16 px-2">
            {bottomTabItems?.map((item) => {
              const isActive =
                activePage === item.id ||
                (item.id === "inventory-studios" &&
                  activePage.startsWith("inventory"));
              return (
                <Button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 min-w-[44px] min-h-[44px] rounded-lg transition-colors",
                    isActive
                      ? "text-[#007FFF]"
                      : "text-zinc-400 hover:text-zinc-600",
                  )}
                >
                  <item.icon
                    className={cn("h-5 w-5", isActive && "text-[#007FFF]")}
                  />
                  <span
                    className={cn(
                      "text-[10px]",
                      isActive ? "font-semibold" : "font-medium",
                    )}
                  >
                    {item.label}
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
