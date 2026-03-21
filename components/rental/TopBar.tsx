import React from "react";
import { Search, Bell, ChevronRight, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TopBarProps {
  activePage: string;
}

const pageLabels: Record<string, string> = {
  overview: "Overview",
  orders: "Orders & Booking",
  financials: "Financial & Payment",
  agreements: "Agreements",
  packages: "Packages",
  bundles: "Bundles",
  "inventory-studios": "Studios",
  "inventory-equipment": "Equipments",
  "inventory-vehicles": "Vehicles",
  "inventory-locations": "Locations",
  "inventory-props": "Props",
  "inventory-costumes": "Costumes",
  messages: "Message",
  calendar: "Calendar & Schedule",
  settings: "Settings",
};

const pageParents: Record<string, string> = {
  "inventory-studios": "Inventory",
  "inventory-equipment": "Inventory",
  "inventory-vehicles": "Inventory",
  "inventory-locations": "Inventory",
  "inventory-props": "Inventory",
  "inventory-costumes": "Inventory",
};

export function TopBar({ activePage }: TopBarProps) {
  const [searchFocused, setSearchFocused] = React.useState(false);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const pageLabel = pageLabels[activePage] || "Dashboard";
  const parentLabel = pageParents[activePage];
  const notificationCount = 3;

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="h-14 flex items-center justify-between px-6 bg-white/95 backdrop-blur-sm border-b border-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      {/* Left: Breadcrumb */}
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

      {/* Right: Search + Actions + Profile */}
      <div className="flex items-center gap-1">
        {/* Search */}
        <div
          className={cn(
            "relative flex items-center gap-2 rounded-lg border px-3 h-[34px] transition-all duration-200",
            searchFocused
              ? "border-[#007FFF] ring-2 ring-[#007FFF]/10 w-56 bg-white shadow-sm"
              : "border-zinc-200/80 w-44 bg-zinc-50/80 hover:bg-zinc-100/80 hover:border-zinc-300",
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
          {!searchFocused && (
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-[4px] border border-zinc-200 bg-white px-1.5 py-0.5 text-[9px] text-zinc-400 font-mono shadow-[0_1px_0_rgba(0,0,0,0.05)]">
              ⌘K
            </kbd>
          )}
        </div>

        {/* Help */}
        <button className="p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors duration-150">
          <HelpCircle className="h-[16px] w-[16px]" />
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors duration-150">
          <Bell className="h-[16px] w-[16px]" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 flex h-[14px] w-[14px] items-center justify-center rounded-full bg-[#007FFF] text-[8px] font-bold text-white ring-[1.5px] ring-white">
              {notificationCount}
            </span>
          )}
        </button>

        {/* Separator */}
        <div className="h-6 w-px bg-zinc-200/70 mx-1.5" />

        {/* Profile */}
        <button className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-zinc-100 transition-colors duration-150 group">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#007FFF]/15 to-[#007FFF]/5 flex items-center justify-center ring-1 ring-[#007FFF]/10">
            <span className="text-[#007FFF] text-[11px] font-semibold">JD</span>
          </div>
          <div className="hidden md:flex flex-col items-start">
            <span className="text-[12px] font-medium text-zinc-800 leading-none">
              John Doe
            </span>
            <span className="text-[10px] text-zinc-400 leading-none mt-1">
              Admin
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
