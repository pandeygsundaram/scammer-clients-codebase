// components/layout/TopBar.tsx
"use client";

import { useState, useEffect } from "react";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  Bell,
  MessageCircle,
  ChevronDown,
  Wallet,
  Search,
  X,
  ShoppingCart,
  Filter,
  RotateCcw,
  LogOut,
  User,
} from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { CartDrawer } from "@/components/newspaper/CartDrawer";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { clearAuthData, getAuthToken, API_BASE_URL } from "@/lib/api/config";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import toast from "react-hot-toast";
import { Poppins } from "next/font/google";
import { persistor } from "@/shared/store/store";
import { useAppDispatch } from "@/shared/store/hooks";
import { setProfile } from "../cast-crew/redux/castCrewSlice";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

// Filter options data
const locationOptions = [
  "All Location",
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Pune",
  "Pan India",
];
const languageOptions = ["All Language", "English", "Hindi", "Multi Language"];
const formatOptions = [
  "All Format",
  "Full Page",
  "Half Page",
  "Quarter Page",
  "Jacket/Cover",
];
const sortOptions = [
  "Popular",
  "Price: High to Low",
  "Price: Low to High",
  "Highest Reach",
  "Newest",
];

// Page name mapping
const pageNames: Record<string, string> = {
  "/overview": "Overview",
  "/script-writing": "Script Writing",
  "/breakdown": "Breakdown",
  "/newspaper": "Newspaper Advertising",
  "/magazines": "Magazine Advertising",
  "/radio-ad": "Radio Advertising",
  "/tv-ad": "TV Advertising",
  "/ott-streaming": "OTT Streaming",
  "/web-portals": "Web Portals",
  "/transit-media": "Transit Media",
  "/schedule": "Schedule",
  "/seller": "Seller",
  "/finance": "Finance",
  "/agreement": "Agreement",
  "/copyrights": "Copyrights",
  "/audition": "Audition",
  "/calendar": "Calendar",
  "/contacts": "Contacts",
  "/settings": "Settings",
};

interface TopBarProps {
  sidebarExpanded?: boolean;
  userName?: string;
  userEmail?: string;
  movieName?: string;
  pageName?: string;
  searchPlaceholder?: string;
  showFilters?: boolean;
  showRevisionToggle?: boolean;
  revisionsOpen?: boolean;
  onToggleRevisions?: () => void;
  onCloseSidebar?: () => void;
  onCloseSubmenu?: () => void;
  onToggleSubmenu?: () => void;
  onSearch?: (query: string) => void;
  onLocationFilter?: (location: string) => void;
  onLanguageFilter?: (language: string) => void;
  onFormatFilter?: (format: string) => void;
  onSortChange?: (sort: string) => void;
}

// ✅ Helper: check if a string looks like an email
const isEmail = (str?: string | null): boolean =>
  str ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str.trim()) : false;

// ✅ Helper: check if a string looks like a phone number
const isPhoneNumber = (str?: string | null): boolean =>
  str ? /^[\d+\-\s()]{7,15}$/.test(str.trim()) : false;

// ✅ Helper: extract a display name from an email address
const nameFromEmail = (email: string): string =>
  email
    .split("@")[0]
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

export function TopBar({
  sidebarExpanded = false,
  userName,
  userEmail,
  movieName = "Project",
  pageName,
  searchPlaceholder = "Search...",
  showFilters = true,
  showRevisionToggle = false,
  revisionsOpen = false,
  onToggleRevisions,
  onCloseSubmenu,
  onToggleSubmenu,
  onCloseSidebar,
  onSearch,
  onLocationFilter,
  onLanguageFilter,
  onFormatFilter,
  onSortChange,
}: TopBarProps) {
  const { cartCount } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  const [cartOpen, setCartOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);

  // ✅ Internal user profile state — fetched from API for consistency with ScriptTopbar
  const {
    name: displayName,
    email: displayEmail,
    role: displayRole,
  } = useResolvedUser(userName ?? undefined);

  // Dropdown states
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState("All Location");
  const [selectedLanguage, setSelectedLanguage] = useState("All Language");
  const [selectedFormat, setSelectedFormat] = useState("All Format");
  const [selectedSort, setSelectedSort] = useState("Popular");

  // Active filters for display
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // ✅ Fetch user profile from API — same source as ScriptTopbar uses via session

  // ✅ Final display values: API profile > props > defaults
  // This ensures consistency with ScriptTopbar which also gets data from the session/API

  const userInitial = (displayName?.trim()?.[0] ?? "U").toUpperCase();

  const displayPageName = pageName || pageNames[pathname] || "Project";
  const displayMovieName = movieName || "Project";
  const dispatch = useAppDispatch();

  // Scroll behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showUserMenu && !target.closest(".user-menu-container")) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  const handleDropdownToggle = (dropdown: string) => {
    setOpenDropdown(openDropdown === dropdown ? null : dropdown);
  };

  const handleSelect = (dropdown: string, value: string) => {
    switch (dropdown) {
      case "location":
        setSelectedLocation(value);
        onLocationFilter?.(value);
        if (value !== "All Location") {
          addFilter(`Location: ${value}`);
        } else {
          removeFilterByType("Location");
        }
        break;
      case "language":
        setSelectedLanguage(value);
        onLanguageFilter?.(value);
        if (value !== "All Language") {
          addFilter(`Language: ${value}`);
        } else {
          removeFilterByType("Language");
        }
        break;
      case "format":
        setSelectedFormat(value);
        onFormatFilter?.(value);
        if (value !== "All Format") {
          addFilter(`Format: ${value}`);
        } else {
          removeFilterByType("Format");
        }
        break;
      case "sort":
        setSelectedSort(value);
        onSortChange?.(value);
        break;
    }
    setOpenDropdown(null);
  };

  const addFilter = (filter: string) => {
    setActiveFilters((prev) => {
      const filterType = filter.split(":")[0];
      const filtered = prev.filter((f) => !f.startsWith(filterType));
      return [...filtered, filter];
    });
  };

  const removeFilterByType = (filterType: string) => {
    setActiveFilters((prev) => prev.filter((f) => !f.startsWith(filterType)));
  };

  const removeFilter = (filter: string) => {
    setActiveFilters((prev) => prev.filter((f) => f !== filter));

    if (filter.startsWith("Location:")) {
      setSelectedLocation("All Location");
      onLocationFilter?.("All Location");
    } else if (filter.startsWith("Language:")) {
      setSelectedLanguage("All Language");
      onLanguageFilter?.("All Language");
    } else if (filter.startsWith("Format:")) {
      setSelectedFormat("All Format");
      onFormatFilter?.("All Format");
    }
  };

  const resetFilters = () => {
    setSelectedLocation("All Location");
    setSelectedLanguage("All Language");
    setSelectedFormat("All Format");
    setSelectedSort("Popular");
    setActiveFilters([]);
    setSearchQuery("");
    onLocationFilter?.("All Location");
    onLanguageFilter?.("All Language");
    onFormatFilter?.("All Format");
    onSortChange?.("Popular");
    onSearch?.("");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch?.(value);
  };

  // ✅ Logout — same as ScriptTopbar
  const handleLogout = async () => {
    try {
      setShowUserMenu(false);

      clearAuthData();
      console.log("✅ User logged out - localStorage cleared");

      dispatch(setProfile(null));

      await persistor.purge(); // 👈 clears redux-persist storage
      console.log("✅ Redux persisted store cleared");

      await handleSignOut();
      toast.success("Logged out successfully");
      router.push("/auth/login");
    } catch (error) {
      console.error("❌ Error during logout:", error);
      toast.error("Logout encountered an issue, redirecting...");
      router.push("/auth/login");
    }
  };

  /*
   * ============================================================
   * Z-INDEX HIERARCHY (keep in sync across all components):
   *
   *   z-50  → Drawers, Sheets, Modals (shadcn/radix default)
   *   z-[48] → TopBar user dropdown menu
   *   z-[47] → TopBar user dropdown backdrop
   *   z-[45] → TopBar first row (main nav bar)
   *   z-[44] → CompareBar (bottom sticky bar)
   *   z-[42] → TopBar filter dropdowns
   *   z-[41] → TopBar filter dropdown backdrop
   *   z-[40] → TopBar movable section (second/third rows)
   *   z-[35] → Page-level filter dropdown backdrop
   *   z-[30] → Page-level filter dropdowns
   *   z-[1]  → Content header / filters section
   *   z-0    → Cards grid / main content
   * ============================================================
   */

  return (
    <>
      {/* Top Row — z-[45] */}
      <div
        className={`${poppins.className} fixed top-0 right-0 left-[220px] h-16 bg-white dark:bg-card border-b border-border z-[45]`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs font-bold rounded">
                V2
              </span>
              <span className="text-sm font-semibold text-foreground">
                {displayMovieName}
              </span>
            </div>
            <div className="h-6 w-px bg-border" />
            <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <div className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center">
                <Wallet className="w-3 h-3" />
              </div>
              <span className="text-sm font-medium">Budget</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button className="relative p-2 hover:bg-muted rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                9
              </span>
            </button>

            <button className="relative p-2 hover:bg-blue-700 rounded-lg transition-colors bg-blue-600">
              <MessageCircle className="w-5 h-5 text-white" />
            </button>

            <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-muted rounded-lg transition-colors">
              <span className="text-lg">🇬🇧</span>
              <span className="text-sm text-muted-foreground font-medium">
                English
              </span>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* ✅ User menu — now shows same data as ScriptTopbar */}
            <div className="relative user-menu-container">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2.5 pl-3 ml-2 border-l border-border hover:bg-muted rounded-lg pr-2 py-1 transition-colors"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                  <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                    {userInitial}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-sm font-semibold text-foreground">
                    {displayName}
                  </div>
                  {/* <div className="text-xs text-muted-foreground">
                    {displayRole}
                  </div> */}
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-muted-foreground transition-transform",
                    showUserMenu && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-[47]"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-card border border-border rounded-lg shadow-lg py-2 z-[48]"
                    >
                      {/* ✅ Dropdown header — shows name + email (matching ScriptTopbar) */}
                      <div className="px-4 py-3 border-b border-border">
                        <div className="text-sm font-semibold text-foreground">
                          {displayName}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {displayEmail}
                        </div>
                        {/* {displayRole && (
                          <div className="text-[10px] text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400 px-1.5 py-0.5 rounded mt-1.5 inline-block font-medium">
                            {displayRole}
                          </div>
                        )} */}
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            router.push("/profile");
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                        >
                          <User className="w-4 h-4" />
                          Profile Settings
                        </button>
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            router.push("/settings");
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                        >
                          <Wallet className="w-4 h-4" />
                          Settings
                        </button>
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            router.push("/billing");
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                        >
                          <Wallet className="w-4 h-4" />
                          Billing
                        </button>
                      </div>

                      <div className="border-t border-border pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full px-4 py-2 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          Log out
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Movable Sections — z-[40] */}
      <motion.div
        className={`${poppins.className} fixed top-16 right-0 bg-white dark:bg-card border-b border-border z-[40] shadow-sm`}
        animate={{
          y: isVisible ? 0 : -400,
          left: sidebarExpanded ? 460 : 220,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
        }}
      >
        {/* Second Row */}
        <div
          className={cn(
            "px-6 py-3 flex items-center justify-between",
            showFilters ? "border-b border-border" : "",
          )}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                className="cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => onCloseSubmenu?.()}
                aria-label="Close Sidebar"
              >
                <Image
                  src="/script/toggle.svg"
                  alt="Close Sidebar"
                  width={25}
                  height={14.3}
                />
              </button>

              <span className="text-sm font-semibold text-foreground">
                List Name
              </span>
            </div>
            <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded font-medium">
              5 Lists
            </span>
            <div className="relative">
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-64 h-9 pl-9 pr-3 text-sm bg-muted border border-border rounded-lg placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    onSearch?.("");
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-muted-foreground/20 rounded transition-colors"
                >
                  <X className="w-3 h-3 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2"></div>
        </div>

        {/* Third Row - Filters (Conditional) */}
        {showFilters && (
          <>
            <div className="px-6 py-3 flex items-center gap-4 border-b border-border">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Filter className="w-4 h-4" />
              </div>

              <div className="flex items-center gap-2 flex-1">
                <FilterDropdown
                  label={selectedLocation}
                  options={locationOptions}
                  isOpen={openDropdown === "location"}
                  onToggle={() => handleDropdownToggle("location")}
                  onSelect={(value) => handleSelect("location", value)}
                />

                <FilterDropdown
                  label={selectedLanguage}
                  options={languageOptions}
                  isOpen={openDropdown === "language"}
                  onToggle={() => handleDropdownToggle("language")}
                  onSelect={(value) => handleSelect("language", value)}
                />

                <FilterDropdown
                  label={selectedFormat}
                  options={formatOptions}
                  isOpen={openDropdown === "format"}
                  onToggle={() => handleDropdownToggle("format")}
                  onSelect={(value) => handleSelect("format", value)}
                />

                <FilterDropdown
                  label={selectedSort}
                  options={sortOptions}
                  isOpen={openDropdown === "sort"}
                  onToggle={() => handleDropdownToggle("sort")}
                  onSelect={(value) => handleSelect("sort", value)}
                />
              </div>

              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-sm text-destructive hover:text-destructive/80 font-medium transition-colors disabled:opacity-50"
                disabled={
                  activeFilters.length === 0 &&
                  !searchQuery &&
                  selectedSort === "Popular"
                }
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>

            <AnimatePresence>
              {activeFilters.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 py-2.5 flex items-center gap-2 bg-muted/30 overflow-hidden"
                >
                  <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 flex-shrink-0">
                    <Filter className="w-3.5 h-3.5" />
                    Active Filters:
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {activeFilters.map((filter) => (
                      <FilterTag
                        key={filter}
                        label={filter}
                        onRemove={() => removeFilter(filter)}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </motion.div>

      <AnimatePresence>
        {cartOpen && (
          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

interface FilterDropdownProps {
  label: string;
  options: string[];
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
}

function FilterDropdown({
  label,
  options,
  isOpen,
  onToggle,
  onSelect,
}: FilterDropdownProps) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={cn(
          "flex items-center gap-2 h-9 px-3 bg-card border border-border rounded-lg text-sm transition-colors whitespace-nowrap",
          isOpen
            ? "border-blue-500 text-foreground shadow-sm"
            : "text-muted-foreground hover:border-muted-foreground hover:text-foreground",
        )}
      >
        <span>{label}</span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-[41]" onClick={onToggle} />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-1 min-w-[180px] bg-white dark:bg-card border border-border rounded-lg shadow-lg z-[42] py-1 overflow-hidden"
            >
              {options.map((option) => (
                <button
                  key={option}
                  onClick={() => onSelect(option)}
                  className={cn(
                    "w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors",
                    option === label
                      ? "text-blue-600 font-medium bg-blue-50"
                      : "text-foreground",
                  )}
                >
                  {option}
                  {option === label && (
                    <span className="ml-2 text-blue-600">✓</span>
                  )}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FilterTagProps {
  label: string;
  onRemove: () => void;
}

function FilterTag({ label, onRemove }: FilterTagProps) {
  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-100 text-blue-600 text-xs font-medium rounded border border-blue-200"
    >
      {label}
      <button
        onClick={onRemove}
        className="hover:text-blue-800 transition-colors"
        aria-label={`Remove ${label} filter`}
      >
        <X className="w-3 h-3" />
      </button>
    </motion.span>
  );
}
