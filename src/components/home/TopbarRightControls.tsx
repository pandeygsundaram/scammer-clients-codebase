"use client";

import { Bell, HelpCircle, LogOut, MessageCircle } from "lucide-react";
import { FaUserCircle } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { handleSignOut } from "@/lib/auth/signOutServerAction";

interface Props {
  /** Optional fallback display name, forwarded to useResolvedUser */
  fallbackName?: string;
}

/**
 * Standardized right-side controls for the producer topnav.
 * Order: FAQ → Messages → Notifications → divider → Profile → Logout.
 *
 * Profile click navigates to /settings (no dropdown).
 * Logout signs out, clears cast/crew store, redirects to /auth/login.
 */
export function TopbarRightControls({ fallbackName }: Props) {
  const { name: displayName, role, image, isLoading } = useResolvedUser(fallbackName);
  const router = useRouter();
  const { setProfile } = useCastCrewStore();
  const displayRole = role || "User";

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
        onClick={() => router.push("/faq")}
        className="p-2 rounded-full hover:bg-gray-100 transition"
        aria-label="Help / FAQ"
      >
        <HelpCircle className="w-5 h-5 text-gray-600" />
      </button>

      {/* Messages */}
      <button
        className="p-2 rounded-full hover:bg-gray-100 transition"
        aria-label="Messages"
      >
        <MessageCircle className="w-5 h-5 text-gray-600" />
      </button>

      {/* Notifications */}
      <button
        className="relative p-2 rounded-full hover:bg-gray-100 transition"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border border-white" />
      </button>

      {/* Vertical divider */}
      <div className="h-6 w-px bg-gray-300 mx-1" />

      {/* Profile pill — click goes to /settings (no dropdown) */}
      <button
        onClick={() => router.push("/settings")}
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-gray-200 hover:bg-gray-50 transition cursor-pointer"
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
        onClick={onLogout}
        className="p-2 rounded-full hover:bg-red-50 transition group"
        aria-label="Logout"
      >
        <LogOut className="w-5 h-5 text-gray-600 group-hover:text-red-600 transition-colors" />
      </button>
    </div>
  );
}
