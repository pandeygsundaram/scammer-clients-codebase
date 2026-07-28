/**
 * Capability-driven navigation registry.
 *
 * Single source of truth for what the Sidebar shows. The Sidebar shell is one
 * reusable component; its CONTENT is the set of nav items whose required
 * `capability` the current user holds.
 *
 * A "capability" is the unit of access - today it's derived coarsely from the
 * account role (producer → all producer modules). Later, when the backend
 * ships per-project / per-module grants (team shares), `useCapabilities()` will
 * return the user's actual grant set and the SAME registry filters down to it
 * with no rework here.
 *
 *   "What items exist for me"  → capabilities (this file + useCapabilities)
 *   "Which item is active"     → pathname (the shell, via usePathname)
 *   "Can I actually open it"   → must ALSO be enforced server-side (middleware
 *                                / data APIs); nav visibility is not security.
 */

import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  House,
  Folder,
  Briefcase,
  MessageSquare,
  Calendar,
  Settings as SettingsIcon,
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  Luggage,
  CalendarDays,
  Video,
  Camera,
  Truck,
  MapPin,
  Clapperboard,
  Shirt,
  ClipboardList,
  Receipt,
} from "lucide-react";

export type NavCategory = "producer" | "cast-crew" | "rental" | "marketing";

export type Capability =
  | "dashboard"
  | "movies"
  | "script"
  | "breakdown"
  | "budget"
  | "schedule"
  | "audition"
  | "booking"
  | "billing"
  | "media"
  | "calendar"
  | "contacts"
  | "settings"
  // cast-crew
  | "workspace"
  | "audition-jobs"
  | "messages"
  | "smart-calendar";

/** Icon is either a public svg path (rendered with next/image) or a lucide icon. */
export type NavIcon = string | LucideIcon;

export type NavItem = {
  icon: NavIcon;
  label: string;
  href: string;
  /** access this item requires; omit for items everyone in scope may see */
  capability?: Capability;
  /**
   * Custom active matcher. Defaults to href-prefix matching in the shell.
   * Needed when the landing URL's id differs from the href's id (e.g. Script
   * Writing links to /script/[movieId] but the editor lives at
   * /script/[screenplayId]/write).
   */
  match?: (pathname: string) => boolean;
};

/** A collapsible parent with child links (e.g. "Media"). */
export type NavGroup = {
  icon: NavIcon;
  label: string;
  capability?: Capability;
  children: NavItem[];
};

export type NavEntry = NavItem | NavGroup;

export function isNavGroup(entry: NavEntry): entry is NavGroup {
  return Array.isArray((entry as NavGroup).children);
}

export type CategoryNav = {
  menu: NavEntry[];
  pages: NavItem[];
};

export type NavContext = {
  pathname: string;
  /** currently-selected movie id, for project-scoped links */
  movieId?: string;
  /**
   * The current account's "home" route. A cast & crew collaborator viewing a
   * shared producer project should send the project "Overview" back to their
   * own home (`/cast-crew`), not the producer dashboard (`/`).
   */
  homeHref?: string;
  /**
   * The logged-in role's nav category. Used to pick the sidebar for
   * non-namespaced routes (mainly the shared dashboard "/"), so a rental /
   * marketing user sees their own nav there instead of the producer default.
   */
  role?: NavCategory;
};

/** Producer navigation - the producer's project workspace. Marketing/media
 * lives under the Marketing (agency) category, not here. */
function producerNav(ctx: NavContext): CategoryNav {
  const isProjectContext =
    ctx.pathname.startsWith("/script/") ||
    ctx.pathname.startsWith("/breakdown/") ||
    ctx.pathname.startsWith("/audition") ||
    ctx.pathname.startsWith("/budget") ||
    ctx.pathname.startsWith("/schedule") ||
    ctx.pathname.startsWith("/booking") ||
    ctx.pathname.startsWith("/billing") ||
    ctx.pathname.startsWith("/cart") ||
    ctx.pathname.startsWith("/censor/") ||
    ctx.pathname.startsWith("/messages/");

  if (isProjectContext) {
    const menu: NavEntry[] = [
      { icon: "/icons/home.svg", label: "Overview", href: ctx.homeHref ?? "/", capability: "dashboard" },
      {
        icon: "/script/write.svg",
        label: "Script Writing",
        href: ctx.movieId ? `/script/${ctx.movieId}` : "/movies",
        capability: "script",
        // Active on /script/[id] and /script/[id]/write (any id - the editor
        // uses screenplayId, not movieId), but NOT on /script/[id]/<media>.
        match: (pathname) => {
          const seg = pathname.split("/").filter(Boolean); // ["script","<id>","<sub>"]
          if (seg[0] !== "script") return false;
          if (seg.length === 2) return true; // /script/[id]
          return seg.length >= 3 && seg[2] === "write"; // /script/[id]/write
        },
      },
      {
        icon: "/icons/breakdown.svg",
        label: "Breakdown",
        // Fall back to the projects list (not home) when there's no movie id,
        // matching Script Writing above.
        href: ctx.movieId ? `/breakdown/${ctx.movieId}` : "/movies",
        capability: "breakdown",
      },
      { icon: "/icons/budget.svg", label: "Budget", href: "/budget", capability: "budget" },
      { icon: "/icons/schedule.svg", label: "Schedule", href: "/schedule", capability: "schedule" },
      { icon: "/icons/audition.svg", label: "Audition", href: "/audition", capability: "audition" },
      { icon: ClipboardList, label: "Booking & Call Sheet", href: "/booking", capability: "booking" },
      { icon: Receipt, label: "Payment & Invoice", href: "/billing", capability: "billing" },
    ];

    return {
      menu,
      pages: [
        {
          icon: MessageSquare,
          label: "Messages",
          href: ctx.movieId ? `/messages/${ctx.movieId}` : "/messages",
          capability: "messages",
          match: (pathname) =>
            pathname === "/messages" || pathname.startsWith("/messages/"),
        },
        { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar", capability: "calendar" },
        // Contacts hidden for now - re-enable later.
        // { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts", capability: "contacts" },
      ],
    };
  }

  return {
    menu: [
      { icon: "/icons/home.svg", label: "Dashboard", href: "/", capability: "dashboard" },
      { icon: "/icons/cinema.svg", label: "Projects", href: "/movies", capability: "movies" },
    ],
    pages: [
      { icon: MessageSquare, label: "Messages", href: "/messages", capability: "messages" },
      { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar", capability: "calendar" },
      // Contacts hidden for now - re-enable later.
      // { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts", capability: "contacts" },
      { icon: "/icons/settings.svg", label: "Settings", href: "/settings", capability: "settings" },
    ],
  };
}

/** Cast & Crew navigation. */
function castCrewNav(_ctx: NavContext): CategoryNav {
  return {
    menu: [
      { icon: House, label: "Overview", href: "/cast-crew", capability: "dashboard" },
      { icon: Folder, label: "Workspace", href: "/cast-crew/workspace", capability: "workspace" },
      { icon: Briefcase, label: "Audition & Jobs", href: "/cast-crew/audition-jobs", capability: "audition-jobs" },
      { icon: ShoppingCart, label: "Orders & Booking", href: "/jobs" },
      { icon: CreditCard, label: "Billing & Invoices", href: "/cast-crew/billing" },
      // { icon: MessageSquare, label: "Messages", href: "/cast-crew/messages", capability: "messages" },
      { icon: Calendar, label: "Smart Calendar", href: "/cast-crew/smart-calendar", capability: "smart-calendar" },
    ],
    pages: [
      { icon: MessageSquare, label: "Messages", href: "/cast-crew/messages", capability: "messages" },
      { icon: SettingsIcon, label: "Settings", href: "/cast-crew/settings", capability: "settings" },
    ],
  };
}

/** Marketing (agency) navigation - agency hub. Per-project Media surfaces
 * (Print, Broadcast, Paid Ads, Social, …) live under the project's Budget →
 * Marketing sidebar, not here. */
function marketingNav(_ctx: NavContext): CategoryNav {
  return {
    menu: [
      { icon: LayoutDashboard, label: "Overview", href: "/marketing/overview" },
      { icon: ShoppingCart, label: "Orders & Booking", href: "/marketing/orders" },
      { icon: CreditCard, label: "Billing & Invoices", href: "/marketing/financials" },
      {
        icon: Luggage,
        label: "Inventory",
        children: [
          { icon: Luggage, label: "Newspaper", href: "/marketing/newspaper" },
          { icon: BookOpen, label: "Magazines", href: "/marketing/magazines" },
        ],
      },
    ],
    pages: [
      { icon: MessageSquare, label: "Messages", href: "/marketing/messages" },
      { icon: CalendarDays, label: "Calendar", href: "/marketing/calendar" },
      { icon: SettingsIcon, label: "Settings", href: "/marketing/settings" },
    ],
  };
}

/** Rental (agency) navigation, with an Inventory group. */
function rentalNav(_ctx: NavContext): CategoryNav {
  return {
    menu: [
      { icon: LayoutDashboard, label: "Overview", href: "/rental/overview" },
      { icon: ShoppingCart, label: "Orders & Booking", href: "/rental/orders" },
      { icon: CreditCard, label: "Billing & Invoices", href: "/rental/billing" },
      // { icon: FileText, label: "Agreements", href: "/rental/agreements" },
      // { icon: Package, label: "Packages", href: "/rental/packages" },
      // { icon: Boxes, label: "Bundles", href: "/rental/bundles" },
      {
        icon: Video,
        label: "Inventory",
        children: [
          { icon: Video, label: "Studios", href: "/rental/inventory-studios" },
          { icon: Camera, label: "Equipments", href: "/rental/inventory-equipment" },
          { icon: Truck, label: "Vehicles", href: "/rental/inventory-vehicles" },
          { icon: MapPin, label: "Locations", href: "/rental/inventory-locations" },
          { icon: Clapperboard, label: "Props", href: "/rental/inventory-props" },
          { icon: Shirt, label: "Costumes", href: "/rental/inventory-costumes" },
        ],
      },
    ],
    pages: [
      { icon: MessageSquare, label: "Messages", href: "/rental/messages" },
      { icon: CalendarDays, label: "Calendar", href: "/rental/calendar" },
      { icon: SettingsIcon, label: "Settings", href: "/rental/settings" },
    ],
  };
}

/**
 * Producer *project* workspace routes. A collaborator of any role viewing a
 * shared producer project sees these, so they always use the producer nav
 * regardless of the viewer's own role.
 */
const PRODUCER_WORKSPACE_PREFIXES = [
  "/script",
  "/breakdown",
  "/audition",
  "/budget",
  "/schedule",
  "/censor",
  "/booking",
  "/movies",
  "/cart",
  "/billing",
];

/**
 * Pick the category whose nav applies to the current route:
 *   1. namespaced workspaces decide by URL prefix (/rental, /marketing, ...);
 *   2. shared producer project routes always use the producer nav;
 *   3. everything else (the shared chrome: "/", "/settings", "/faq", ...) is
 *      decided by the logged-in role, so every stakeholder sees their own nav.
 */
export function categoryForPath(pathname: string, role?: NavCategory): NavCategory {
  if (pathname.startsWith("/cast-crew")) return "cast-crew";
  if (pathname.startsWith("/jobs")) return "cast-crew"; // non-producer bookings view
  if (pathname.startsWith("/marketing")) return "marketing";
  if (pathname.startsWith("/rental")) return "rental";
  if (PRODUCER_WORKSPACE_PREFIXES.some((p) => pathname.startsWith(p))) return "producer";
  return role ?? "producer";
}

/** Map a stakeholder code / role name to its nav category. */
export function roleToCategory(stakeholder?: string, role?: string): NavCategory {
  const s = (stakeholder || "").toLowerCase();
  const r = (role || "").toLowerCase();
  if (s === "rental" || r.includes("rental")) return "rental";
  if (s === "marketing" || r.includes("marketing") || r.includes("agency")) return "marketing";
  if (s === "cast_crew" || r.includes("cast") || r.includes("crew")) return "cast-crew";
  return "producer";
}

const CATEGORY_BUILDERS: Record<
  NavCategory,
  (ctx: NavContext) => CategoryNav
> = {
  producer: producerNav,
  "cast-crew": castCrewNav,
  rental: rentalNav,
  marketing: marketingNav,
};

/** Full nav catalog (pre-filter), chosen by the current route's category. */
function fullCatalog(ctx: NavContext): CategoryNav {
  const category = categoryForPath(ctx.pathname, ctx.role);
  return CATEGORY_BUILDERS[category](ctx);
}

function allowed(
  entry: { capability?: Capability },
  capabilities: Set<Capability>
): boolean {
  if (!entry.capability) return true;
  return capabilities.has(entry.capability);
}

/**
 * Resolve the navigation visible to a user holding `capabilities`.
 * Filters the full catalog (items and group children) to what they may see.
 *
 * NOTE: this is a UI projection only. Route access MUST also be enforced
 * server-side - hiding a nav item does not prevent navigating to its URL.
 */
export function getNav(
  capabilities: Capability[],
  ctx: NavContext
): CategoryNav {
  const capSet = new Set(capabilities);
  const catalog = fullCatalog(ctx);

  const menu = catalog.menu
    .filter((entry) => allowed(entry, capSet))
    .map((entry) =>
      isNavGroup(entry)
        ? { ...entry, children: entry.children.filter((c) => allowed(c, capSet)) }
        : entry
    )
    // drop groups that ended up with no visible children
    .filter((entry) => !isNavGroup(entry) || entry.children.length > 0);

  return {
    menu,
    pages: catalog.pages.filter((i) => allowed(i, capSet)),
  };
}

/** Coarse capability set for the producer account role. */
export const PRODUCER_CAPABILITIES: Capability[] = [
  "dashboard",
  "movies",
  "script",
  "breakdown",
  "budget",
  "schedule",
  "audition",
  "booking",
  "billing",
  "media",
  "messages",
  "calendar",
  "contacts",
  "settings",
];

/**
 * Every capability. Used as the default until the backend exposes real
 * per-user grants - so nav items are shown unfiltered (route-driven category
 * selection already scopes what's relevant). Capability ENFORCEMENT is a
 * separate backend task.
 */
export const ALL_CAPABILITIES: Capability[] = [
  ...PRODUCER_CAPABILITIES,
  "workspace",
  "audition-jobs",
  "messages",
  "smart-calendar",
];
