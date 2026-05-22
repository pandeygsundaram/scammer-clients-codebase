/**
 * Capability-driven navigation registry.
 *
 * Single source of truth for what the Sidebar shows. The Sidebar shell is one
 * reusable component; its CONTENT is the set of nav items whose required
 * `capability` the current user holds.
 *
 * A "capability" is the unit of access — today it's derived coarsely from the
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
  Megaphone,
  Instagram,
  Image as ImageIcon,
  Newspaper,
  BookOpen,
  Radio,
  Tv,
  Bus,
  Building2,
  Globe,
  Users,
  House,
  Folder,
  Briefcase,
  MessageSquare,
  Calendar,
  Settings as SettingsIcon,
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  FileText,
  Package,
  Boxes,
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
};

/** Media sub-items for the project context (all scoped to the movie). */
function mediaChildren(movieId: string): NavItem[] {
  const base = `/script/${movieId}`;
  return [
    { icon: Megaphone, label: "Paid Ads", href: `${base}/paid-ads`, capability: "media" },
    { icon: Instagram, label: "Social Media", href: `${base}/social-media`, capability: "media" },
    { icon: ImageIcon, label: "Posters", href: `${base}/posters`, capability: "media" },
    { icon: Newspaper, label: "Newspaper", href: `${base}/print-media/newspaper`, capability: "media" },
    { icon: BookOpen, label: "Magazines", href: `${base}/print-media/magazines`, capability: "media" },
    { icon: Radio, label: "Radio", href: `${base}/broadcast-media/radio-ad`, capability: "media" },
    { icon: Tv, label: "TV", href: `${base}/broadcast-media/tv-ad`, capability: "media" },
    { icon: Bus, label: "Transit Media", href: `${base}/transit-media`, capability: "media" },
    { icon: Building2, label: "Hoarding", href: `${base}/hoarding`, capability: "media" },
    { icon: Globe, label: "Web Portals", href: `${base}/web-portals`, capability: "media" },
    { icon: Users, label: "Public Presence", href: `${base}/public-presence`, capability: "media" },
  ];
}

/** Producer navigation — mirrors the previous ProducerSidebar behavior, plus a Media group. */
function producerNav(ctx: NavContext): CategoryNav {
  const isProjectContext =
    ctx.pathname.startsWith("/script/") ||
    ctx.pathname.startsWith("/breakdown/") ||
    ctx.pathname.startsWith("/audition") ||
    ctx.pathname.startsWith("/budget") ||
    ctx.pathname.startsWith("/schedule") ||
    ctx.pathname.startsWith("/censor/");

  if (isProjectContext) {
    const menu: NavEntry[] = [
      { icon: "/icons/home.svg", label: "Overview", href: "/", capability: "dashboard" },
      {
        icon: "/script/write.svg",
        label: "Script Writing",
        href: ctx.movieId ? `/script/${ctx.movieId}` : "/movies",
        capability: "script",
        // Active on /script/[id] and /script/[id]/write (any id — the editor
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
        href: ctx.movieId ? `/breakdown/${ctx.movieId}` : "/",
        capability: "breakdown",
      },
      { icon: "/icons/budget.svg", label: "Budget", href: "/budget", capability: "budget" },
      { icon: "/icons/schedule.svg", label: "Schedule", href: "/schedule", capability: "schedule" },
      { icon: "/icons/audition.svg", label: "Audition", href: "/audition", capability: "audition" },
      // TODO: wire real hrefs once the routes exist.
      { icon: ClipboardList, label: "Booking & Call Sheet", href: "#" },
      { icon: Receipt, label: "Payment & Invoice", href: "#" },
    ];

    // Media group only makes sense with a selected movie.
    if (ctx.movieId) {
      menu.push({
        icon: Megaphone,
        label: "Media",
        capability: "media",
        children: mediaChildren(ctx.movieId),
      });
    }

    return {
      menu,
      pages: [
        { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar", capability: "calendar" },
        { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts", capability: "contacts" },
      ],
    };
  }

  return {
    menu: [
      { icon: "/icons/home.svg", label: "Dashboard", href: "/", capability: "dashboard" },
      { icon: "/icons/cinema.svg", label: "Movies", href: "/movies", capability: "movies" },
    ],
    pages: [
      { icon: "/icons/cal.svg", label: "Calendar", href: "/calendar", capability: "calendar" },
      { icon: "/icons/contact.svg", label: "Contacts", href: "/contacts", capability: "contacts" },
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
      { icon: MessageSquare, label: "Messages", href: "/cast-crew/messages", capability: "messages" },
      { icon: Calendar, label: "Smart Calendar", href: "/cast-crew/smart-calendar", capability: "smart-calendar" },
    ],
    pages: [
      { icon: SettingsIcon, label: "Settings", href: "/cast-crew/settings", capability: "settings" },
    ],
  };
}

/** Marketing (agency) navigation, with an Inventory group. */
function marketingNav(_ctx: NavContext): CategoryNav {
  return {
    menu: [
      { icon: LayoutDashboard, label: "Overview", href: "/marketing/overview" },
      { icon: ShoppingCart, label: "Orders & Booking", href: "/marketing/orders" },
      { icon: CreditCard, label: "Billing & Invoices", href: "/marketing/financials" },
      { icon: FileText, label: "Agreements", href: "/marketing/agreements" },
      { icon: Package, label: "Packages", href: "/marketing/packages" },
      { icon: Boxes, label: "Bundles", href: "/marketing/bundles" },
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
      { icon: MessageSquare, label: "Message", href: "/marketing/messages" },
      { icon: CalendarDays, label: "Calendar & Schedule", href: "/marketing/calendar" },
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
      { icon: CreditCard, label: "Billing & Invoices", href: "/rental/financials" },
      { icon: FileText, label: "Agreements", href: "/rental/agreements" },
      { icon: Package, label: "Packages", href: "/rental/packages" },
      { icon: Boxes, label: "Bundles", href: "/rental/bundles" },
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
      { icon: MessageSquare, label: "Message", href: "/rental/messages" },
      { icon: CalendarDays, label: "Calendar & Schedule", href: "/rental/calendar" },
      { icon: SettingsIcon, label: "Settings", href: "/rental/settings" },
    ],
  };
}

/** Pick the category whose nav applies to the current route. */
export function categoryForPath(pathname: string): NavCategory {
  if (pathname.startsWith("/cast-crew")) return "cast-crew";
  if (pathname.startsWith("/marketing")) return "marketing";
  if (pathname.startsWith("/rental")) return "rental";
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
  const category = categoryForPath(ctx.pathname);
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
 * server-side — hiding a nav item does not prevent navigating to its URL.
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
  "media",
  "calendar",
  "contacts",
  "settings",
];

/**
 * Every capability. Used as the default until the backend exposes real
 * per-user grants — so nav items are shown unfiltered (route-driven category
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
