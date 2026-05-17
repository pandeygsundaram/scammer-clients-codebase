"use client";

import React, { useEffect } from "react";
import { Search, Bell, ChevronRight, HelpCircle, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  pageLabels,
  pageParents,
} from "@/features/rental/studio/config/rental";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { auth } from "@/lib/auth/authConfig";
import { useUserStore } from "@/store/useUserStore";
import { getUserInfo } from "@/lib/utils/getUserInfo";

interface TopBarProps {
  activePage: string;
  onHamburgerClick?: () => void;
  isMobile?: boolean;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  accountType?: string;
}

export function AgencyTopNavBar({
  activePage,
  onHamburgerClick,
  isMobile,
  userName,
  userEmail,
  userRole,
  accountType,
}: TopBarProps) {
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const mobileSearchRef = React.useRef<HTMLInputElement>(null);
  const pageLabel = pageLabels[activePage] || "Dashboard";
  const parentLabel = pageParents[activePage];
  const notificationCount = 3;

    const displayName = userName?.trim() || "User";
  const displayEmail = userEmail?.trim() || "";
  const displayRole = userRole ?? "";
  const displayAccountType = accountType ?? "";

  const userInitial = (displayName[0] ?? "U").toUpperCase();

  React.useEffect(() => {
    // const info = getUserInfo();

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isMobile) {
          setMobileSearchOpen(true);
          setTimeout(() => mobileSearchRef.current?.focus(), 100);
        } else {
          searchRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobile]);

  // Mobile: full-width search overlay
  if (mobileSearchOpen && isMobile) {
    return (
      <div className="h-14 sticky top-0 z-20 flex items-center gap-2 px-4 bg-white/95 backdrop-blur-sm border-b border-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="relative flex-1 flex items-center gap-2 rounded-lg border border-[#007FFF] ring-2 ring-[#007FFF]/10 px-3 h-[38px] bg-white">
          <Search className="h-4 w-4 text-zinc-400 shrink-0" />
          <input
            ref={mobileSearchRef}
            type="text"
            placeholder="Search..."
            autoFocus
            className="flex-1 bg-transparent text-[13px] text-zinc-700 placeholder:text-zinc-400 outline-none min-w-0"
          />
        </div>
        <button
          onClick={() => setMobileSearchOpen(false)}
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-14 flex items-center sticky top-0 z-20 justify-between bg-white/95 backdrop-blur-sm border-b border-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        "px-3 sm:px-4 md:px-5 lg:px-6",
      )}
    >
      {/* Left: Hamburger (mobile) + Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Hamburger - only on XS/SM */}
        {isMobile && (
          <button
            onClick={onHamburgerClick}
            className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* XS/SM: Just page title. MD+: Full breadcrumb */}
        {isMobile ? (
          <h1 className="text-[15px] font-semibold text-zinc-800 truncate">
            {pageLabel}
          </h1>
        ) : (
          <nav className="flex items-center gap-1.5 text-[12px] text-zinc-400 min-w-0">
            <span className="hover:text-[#007FFF] cursor-pointer transition-colors duration-150">
              Dashboard
            </span>
            <ChevronRight className="h-3 w-3 shrink-0 text-zinc-300" />
            {parentLabel && (
              <>
                <span className="hover:text-[#007FFF] cursor-pointer transition-colors duration-150">
                  {parentLabel}
                </span>
                <ChevronRight className="h-3 w-3 shrink-0 text-zinc-300" />
              </>
            )}
            <span className="text-zinc-700 font-medium">{pageLabel}</span>
          </nav>
        )}
      </div>

      {/* Right: Search + Actions + Profile */}
      <div className="flex items-center gap-1">
        {/* Mobile: Search icon button */}
        {isMobile ? (
          <button
            onClick={() => {
              setMobileSearchOpen(true);
              setTimeout(() => mobileSearchRef.current?.focus(), 100);
            }}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
        ) : (
          /* Desktop Search */
          <div
            className={cn(
              "relative flex items-center gap-2 rounded-lg border px-3 h-[34px] transition-all duration-200",
              searchFocused
                ? "border-[#007FFF] ring-2 ring-[#007FFF]/10 bg-white shadow-sm"
                : "border-zinc-200/80 bg-zinc-50/80 hover:bg-zinc-100/80 hover:border-zinc-300",
              // MD: compact, LG+: full width
              searchFocused ? "w-56 lg:w-64" : "w-40 md:w-40 lg:w-52",
            )}
          >
            <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search..."
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="flex-1 bg-transparent text-[12px] text-zinc-700 placeholder:text-zinc-400 outline-none min-w-0"
            />
            {/* ⌘K badge - hidden on MD, visible on LG+ */}
            {!searchFocused && (
              <kbd className="hidden lg:inline-flex items-center gap-0.5 rounded-[4px] border border-zinc-200 bg-white px-1.5 py-0.5 text-[9px] text-zinc-400 font-mono shadow-[0_1px_0_rgba(0,0,0,0.05)]">
                ⌘K
              </kbd>
            )}
          </div>
        )}

        {/* Help - hidden on XS/SM, visible on LG+ */}
        <button className="hidden lg:flex p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors duration-150">
          <HelpCircle className="h-[16px] w-[16px]" />
        </button>

        {/* Notifications - always visible */}
        <button className="relative p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors duration-150 min-w-[44px] min-h-[44px] flex items-center justify-center">
          <Bell className="h-[16px] w-[16px]" />
          {notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-[14px] w-[14px] items-center justify-center rounded-full bg-[#007FFF] text-[8px] font-bold text-white ring-[1.5px] ring-white">
              {notificationCount}
            </span>
          )}
        </button>

        {/* Separator - hidden on mobile */}
        <div className="hidden md:block h-6 w-px bg-zinc-200/70 mx-1.5" />

        {/* Profile */}
        <button className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-zinc-100 transition-colors duration-150 group min-h-[44px]">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#007FFF]/15 to-[#007FFF]/5 flex items-center justify-center ring-1 ring-[#007FFF]/10">
            <span className="text-[#007FFF] text-[11px] font-semibold">{userInitial}</span>
          </div>
          {/* Name + role - visible on LG+ */}
          <div className="hidden lg:flex flex-col items-start">
            <span className="text-[12px] font-medium text-zinc-800 leading-none">
              {displayName}
            </span>
            <span className="text-[10px] text-zinc-400 leading-none mt-1">
              {displayRole}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
