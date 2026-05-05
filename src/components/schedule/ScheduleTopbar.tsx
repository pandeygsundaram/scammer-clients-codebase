"use client";

import { IoNotificationsOutline } from "react-icons/io5";
import { FaUserCircle } from "react-icons/fa";
import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuditionStore } from "@/store/useAuditionStore";

interface ScheduleTopbarProps {
  name?: string;
  projectName?: string;
  version?: string;
  notificationCount?: number;
}

const tabs = [
  { label: "Schedule",      icon: "/icons/schedule.svg", href: "/schedule" },
  { label: "Strip Board",   icon: "/icons/b2.svg",       href: "/schedule/strip-board" },
  { label: "Shooting Days", icon: "/icons/b3.svg",       href: "/schedule/shooting-days" },
];

export default function ScheduleTopbar({
  name = "Sam",
  projectName = "Project Name",
  version = "V2",
  notificationCount = 6,
}: ScheduleTopbarProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { selectedMovie } = useAuditionStore();
  const resolvedProjectName = selectedMovie?.title || projectName;

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const isActive = (href: string) =>
    href === "/schedule" ? pathname === href : pathname.startsWith(href);

  return (
    <header className="flex justify-between items-center px-6 py-3.5 bg-white border-b border-gray-100">
      {/* Left: version + project name + divider + tabs */}
      <div className="flex items-center gap-3">
        <span className="bg-blue-50 text-blue-500 text-xs font-semibold px-2.5 py-1 rounded-full">
          {version}
        </span>
        <span className="text-gray-900 font-semibold text-sm">{resolvedProjectName}</span>

        <div className="h-5 w-px bg-gray-200" />

        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => router.push(tab.href)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive(tab.href)
                  ? "bg-blue-50 text-blue-500"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <img src={tab.icon} alt={tab.label} className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right: notifications + chat + user */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative rounded-full">
          <IoNotificationsOutline className="text-[22px] text-gray-600" />
          {notificationCount > 0 && (
            <Badge variant="destructive" className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full p-0 text-[10px] font-bold flex items-center justify-center leading-none border-0">
              {notificationCount}
            </Badge>
          )}
        </Button>

        <Button variant="ghost" size="icon" className="bg-blue-100 hover:bg-blue-200 rounded-full">
          <img src="/chat.svg" alt="chat" className="h-4 w-4" />
        </Button>

        <div className="relative" ref={wrapperRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="cursor-pointer flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition"
            aria-expanded={open}
          >
            <FaUserCircle className="text-[36px] text-purple-400" />
            <div className="text-left">
              <p className="font-semibold text-sm text-gray-900 leading-tight">{name}</p>
              <p className="text-xs text-gray-400 leading-tight">Admin</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400 ml-0.5" />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
              <button
                className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3"
                onClick={() => { router.push("/settings"); setOpen(false); }}
              >
                <img src="/icons/settings.svg" alt="Settings" className="h-5 w-5 flex-shrink-0" />
                <span className="text-gray-800 text-sm">Settings</span>
              </button>
              <button
                className="w-full text-left px-4 py-3 text-red-600 hover:bg-gray-50 flex items-center gap-3"
                onClick={async () => {
                  try { await handleSignOut(); router.push("/auth/login"); }
                  catch (err) { console.error("Sign out failed", err); }
                }}
              >
                <img src="/icons/logout.svg" alt="Log out" className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
