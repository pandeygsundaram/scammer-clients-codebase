"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { useLayoutStore } from "@/store/useLayoutStore";
import {
  isNavGroup,
  type NavEntry,
  type NavGroup,
  type NavIcon,
  type NavItem,
} from "./navRegistry";
import { SidebarTrialCard } from "./SidebarTrialCard";

interface SidebarShellProps {
  menu: NavEntry[];
  pages: NavItem[];
}

function NavIconView({
  icon,
  active,
  className,
}: {
  icon: NavIcon;
  active: boolean;
  className?: string;
}) {
  if (typeof icon === "string") {
    return (
      <Image
        src={icon}
        alt=""
        width={20}
        height={20}
        className={cn(
          active ? "brightness-0 invert opacity-100" : "opacity-70",
          className
        )}
      />
    );
  }
  const Icon = icon;
  return (
    <Icon
      className={cn(
        "w-5 h-5",
        active ? "text-white" : "text-gray-500",
        className
      )}
    />
  );
}

/**
 * Reusable Sidebar shell. The shape (logo, collapse toggle, menu list with
 * optional collapsible groups, divider, pages, hover tooltips, logout) is
 * constant; the items are supplied by the caller (resolved from the user's
 * capabilities via the nav registry). Stays mounted across navigations.
 */
export function SidebarShell({ menu, pages }: SidebarShellProps) {
  const pathname = usePathname();
  const { sidebarExpanded: storedExpanded, toggleSidebar } = useLayoutStore();
  const [mounted, setMounted] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => { setMounted(true); }, []);

  // Use stored value only after mount — before that fall back to the server
  // default (false) so SSR and initial client render always agree.
  const sidebarExpanded = mounted ? storedExpanded : false;

  const hrefActive = (href: string) => {
    if (!href) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const itemActive = (item: NavItem) =>
    item.match ? item.match(pathname) : hrefActive(item.href);

  const groupHasActiveChild = (group: NavGroup) =>
    group.children.some((c) => itemActive(c));

  // Auto-open a group when one of its children is the active route.
  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const entry of menu) {
        if (isNavGroup(entry) && groupHasActiveChild(entry)) {
          next[entry.label] = true;
        }
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, menu]);

  const toggleGroup = (label: string) =>
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));

  const itemClasses = (active: boolean) =>
    cn(
      "text-sm flex items-center gap-3 rounded-xl transition-all relative group",
      sidebarExpanded ? "px-3.5 py-3" : "px-2 py-2.5",
      active
        ? "bg-blue-600 text-white shadow-md shadow-blue-200"
        : "text-gray-600 hover:bg-gray-50",
      !sidebarExpanded && "justify-center"
    );

  const renderItem = (item: NavItem, opts?: { child?: boolean }) => {
    const active = itemActive(item);
    return (
      <li key={`${item.href}::${item.label}`}>
        <Link
          href={item.href}
          className={cn(itemClasses(active), opts?.child && sidebarExpanded && "ml-3")}
        >
          <NavIconView icon={item.icon} active={active} />
          {sidebarExpanded && (
            <span className="font-medium truncate">{item.label}</span>
          )}
          {!sidebarExpanded && (
            <div className="absolute left-16 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-all z-[100] shadow-lg">
              {item.label}
            </div>
          )}
        </Link>
      </li>
    );
  };

  const renderGroup = (groupEntry: NavGroup) => {
    const open = !!openGroups[groupEntry.label];
    const hasActive = groupHasActiveChild(groupEntry);

    return (
      <li key={`group::${groupEntry.label}`}>
        <button
          onClick={() => toggleGroup(groupEntry.label)}
          className={cn(itemClasses(hasActive && !open), "w-full")}
        >
          <NavIconView icon={groupEntry.icon} active={hasActive && !open} />
          {sidebarExpanded && (
            <>
              <span className="font-medium truncate flex-1 text-left">
                {groupEntry.label}
              </span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform",
                  open && "rotate-180"
                )}
              />
            </>
          )}
          {!sidebarExpanded && (
            <div className="absolute left-16 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-all z-[100] shadow-lg">
              {groupEntry.label}
            </div>
          )}
        </button>

        <AnimatePresence initial={false}>
          {open && sidebarExpanded && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="overflow-hidden space-y-1 mt-1"
            >
              {groupEntry.children.map((child) =>
                renderItem(child, { child: true })
              )}
            </motion.ul>
          )}
        </AnimatePresence>
      </li>
    );
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarExpanded ? 216 : 80 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="bg-white flex flex-col h-screen fixed left-0 top-0 border-r border-gray-100 z-50 shadow-sm"
    >
      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-14 w-6 h-6 cursor-pointer bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-all z-50 border-2 border-white"
        title={sidebarExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
      >
        {sidebarExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>

      <div className="flex flex-col flex-1 min-h-0">
        {/* Logo — height matches topbar (56px) */}
        <div
          className={cn(
            "h-14 px-6 border-b border-gray-100 flex items-center transition-all",
            !sidebarExpanded && "px-4 justify-center"
          )}
        >
          <Link href="/">
            {sidebarExpanded ? (
              <Image
                src="/mainlogo.svg"
                alt="CineArtery Logo"
                width={140}
                height={40}
                style={{ height: "auto" }}
                priority
              />
            ) : (
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center overflow-hidden border border-blue-100">
                <Image src="/mlogo.jpeg" alt="Logo" width={36} height={36} />
              </div>
            )}
          </Link>
        </div>

        <nav
          className={cn(
            "flex-1",
            // Expanded: labels are inline, no tooltips → safe to scroll vertically.
            // Collapsed: hover tooltips extend past the 80px rail, so keep overflow
            // visible (the icon list is short and doesn't need scrolling).
            sidebarExpanded
              ? "overflow-y-auto scrollbar-hide"
              : "overflow-visible",
            sidebarExpanded ? "px-3" : "px-2"
          )}
          style={{ overscrollBehavior: "contain" }}
        >
          <ul className="space-y-1.5 my-4">
            {menu.map((entry) =>
              isNavGroup(entry) ? renderGroup(entry) : renderItem(entry)
            )}
          </ul>

          <div
            className={cn(
              "transition-all my-4",
              sidebarExpanded ? "px-2" : "px-0 flex justify-center"
            )}
          >
            <div className="h-px bg-gray-100 w-full" />
          </div>

          <div className="mb-4">
            {sidebarExpanded && (
              <h4 className="text-[10px] font-bold mb-3 text-gray-400 uppercase tracking-widest px-3">
                Pages
              </h4>
            )}
            <ul className="space-y-1.5">{pages.map((p) => renderItem(p))}</ul>
          </div>
        </nav>

        {/* Trial status pinned to the bottom - renders only while in trial, so
            the scrollable nav above is unaffected otherwise. */}
        <SidebarTrialCard collapsed={!sidebarExpanded} />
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
  );
}
