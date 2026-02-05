"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import {
  Folder,
  Briefcase,
  MessageSquare,
  Calendar,
  Settings,
  House,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const menuItems = [
    { icon: House, label: "Overview", href: "/cast-crew" },
    { icon: Folder, label: "Workspace", href: "/cast-crew/workspace" },
    {
      icon: Briefcase,
      label: "Audition & Jobs",
      href: "/cast-crew/audition-jobs",
    },
    { icon: MessageSquare, label: "Messages", href: "/cast-crew/messages" },
    {
      icon: Calendar,
      label: "Smart Calendar",
      href: "/cast-crew/smart-calendar",
    },
    { icon: Settings, label: "Settings", href: "/cast-crew/settings" },
  ];

  // Simple active matching like first example
  const isActive = (href: string) => pathname === href;

  return (
    <aside className="w-56 bg-white lex flex-col h-screen fixed left-0 top-0 border-r border-gray-100 z-50">
      {/* === TOP SECTION === */}
      <div className="flex flex-col">
        <div className="px-6 pt-4 pb-4 border-b border-gray-100">
          <Image
            src="/mainlogo.svg"
            alt="CineArtery Logo"
            width={140}
            height={40}
          />
        </div>

        <nav className="flex-1 px-4 overflow-y-auto scrollbar-hide">
          <ul className="space-y-1 my-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors ${
                    active
                      ? "bg-blue-100 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-blue-50"
                  }`}
                >
                  {/* <div className="shrink-0 w-6 h-6 flex items-center justify-center"> */}
                  <Icon
                    className={`w-5 h-5 ${
                      active ? "opacity-100" : "opacity-70"
                    } transition-transform`}
                  />
                  {/* </div> */}
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="px-2 pb-2 m-3 mt-auto">
        <div
          className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center"
          style={{
            backgroundImage: "url('/bg.svg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
          <div className="relative z-10 flex flex-col items-center space-y-1">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
              <Image
                src="/logo.svg"
                alt="CineArtery Logo"
                width={24}
                height={24}
              />
            </div>
            <h2 className="text-white font-semibold">CineArtery</h2>
            <p className="text-blue-100 text-xs leading-tight">
              Get access to all features on CineArtery
            </p>
            <button
              onClick={() => router.push("/pricing")}
              className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Get Pro
            </button>
          </div>
        </div>
      </div>

      {/* {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowLogoutConfirm(false)}
          />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100 animate-in slide-in-from-bottom-4 duration-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Confirm Log out
            </h3>
            <p className="mt-3 text-gray-600 text-sm">
              Are you sure you want to log out? You'll need to sign in again to
              access your account.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    setSigningOut(true);
                    await handleSignOut();
                  } catch (err) {
                    console.error("Log out failed", err);
                  } finally {
                    setSigningOut(false);
                    setShowLogoutConfirm(false);
                  }
                }}
                disabled={signingOut}
                className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl cursor-pointer font-medium shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {signingOut ? "Signing out..." : "Log out"}
              </button>
            </div>
          </div>
        </div>
      )} */}
    </aside>
  );
}
