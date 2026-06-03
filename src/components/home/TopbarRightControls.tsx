"use client";

import {
  Bell,
  HelpCircle,
  LogOut,
  MessageCircle,
  MessageSquare,
  ShoppingCart,
} from "lucide-react";
import { FaUserCircle } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useIsInProject } from "@/hooks/useIsInProject";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { useCartStore } from "@/store/useCartStore";

interface Props {
  /** Optional fallback display name, forwarded to useResolvedUser */
  fallbackName?: string;
}

/**
 * Standardized right-side controls for the producer topnav.
 *
 * Outside a project: FAQ → Messages → Notifications → divider → Profile → Logout.
 * Inside a project:  FAQ → Messages → Cart → Notifications → Comment → Share
 *                      → divider → Profile → Logout.
 *
 * Project-only controls (Cart, Comment, Share) are UI-only placeholders for
 * now — no click behavior wired until the underlying features exist.
 *
 * Profile click navigates to /settings (no dropdown).
 * Logout signs out, clears cast/crew store, redirects to /auth/login.
 */
export function TopbarRightControls({ fallbackName }: Props) {
  const { name: displayName, role, image, isLoading } = useResolvedUser(fallbackName);
  const router = useRouter();
  const { setProfile } = useCastCrewStore();
  const { cartCount } = useCartStore();
  const inProject = useIsInProject();
  const displayRole = role || "User";
  const injectedAttributeGuard = { suppressHydrationWarning: true };

  const onLogout = async () => {
    try {
      await handleSignOut();
      setProfile(null);
      router.push("/auth/login");
    } catch (err) {
      console.error("Sign out failed", err);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* FAQ */}
      <button
        {...injectedAttributeGuard}
        onClick={() => router.push("/faq")}
        className="p-2 rounded-lg hover:bg-gray-100 transition"
        aria-label="Help / FAQ"
      >
        <HelpCircle className="w-5 h-5 text-gray-600" />
      </button>

      {/* Comment — project only (UI placeholder, no click yet) */}
      {inProject && (
        <button
          {...injectedAttributeGuard}
          className="p-2 rounded-lg hover:bg-gray-100 transition"
          aria-label="Comments"
        >
          <MessageSquare className="w-5 h-5 text-gray-600" />
        </button>
      )}

      {/* Cart — project only. Hidden on welcome / movie-list screens
          where there is no project context to add items into. */}
      {inProject && (
        <button
          {...injectedAttributeGuard}
          onClick={() => router.push("/cart")}
          className="relative flex items-center gap-2 px-4 py-1.5 mx-1 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 cursor-pointer group"
          aria-label="Cart"
        >
          <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-110" />
          <span className="hidden sm:inline">Cart</span>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-in zoom-in duration-300">
              {cartCount}
            </span>
          )}
        </button>
      )}

      {/* Notifications */}
      <button
        {...injectedAttributeGuard}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border border-white" />
      </button>

      {/* Messages */}
      <button
        {...injectedAttributeGuard}
        className="p-2 rounded-lg hover:bg-gray-100 transition"
        aria-label="Messages"
      >
        <MessageCircle className="w-5 h-5 text-gray-600" />
      </button>

      {/* Share — project only (UI placeholder, no click yet) */}
      {inProject && (
        <button
          {...injectedAttributeGuard}
          className="ml-1 px-5 py-1.5 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold transition cursor-pointer"
          aria-label="Share"
        >
          Share
        </button>
      )}

      {/* Vertical divider */}
      <div className="h-6 w-px bg-gray-300 mx-1" />

      {/* Profile pill — click goes to /settings (no dropdown) */}
      <button
        {...injectedAttributeGuard}
        onClick={() => router.push("/settings")}
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-2xl border border-gray-200 hover:bg-gray-50 transition cursor-pointer"
      >
        {image ? (
          <img
            src={image}
            alt={displayName}
            className="w-9 h-9 rounded-full object-cover ring-1 ring-gray-200"
          />
        ) : (
          <FaUserCircle className="w-9 h-9 text-gray-300" />
        )}
        {isLoading ? (
          /* Skeleton placeholder until the authoritative profile resolves —
             avoids flickering through session → profile values. */
          <div className="text-left leading-tight space-y-1.5">
            <div className="h-3.5 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
          </div>
        ) : (
          <div className="text-left leading-tight">
            <p className="font-bold text-sm text-gray-900 leading-none mb-1">
              {displayName}
            </p>
            <span className="inline-block rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold leading-none text-gray-600">
              {displayRole}
            </span>
          </div>
        )}
      </button>

      {/* Logout */}
      <button
        {...injectedAttributeGuard}
        onClick={onLogout}
        className="p-2 rounded-lg hover:bg-red-50 transition group"
        aria-label="Logout"
      >
        <LogOut className="w-5 h-5 text-gray-600 group-hover:text-red-600 transition-colors" />
      </button>
    </div>
  );
}
