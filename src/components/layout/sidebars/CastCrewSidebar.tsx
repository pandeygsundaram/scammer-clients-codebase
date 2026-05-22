"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  House,
  Folder,
  Briefcase,
  MessageSquare,
  Calendar,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import { useLayoutStore } from "@/store/useLayoutStore";
import { motion } from "framer-motion";

/* -------------------- MENU CONFIG -------------------- */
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

/* -------------------- COMPONENT -------------------- */
export default function CastCrewSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarExpanded, toggleSidebar } = useLayoutStore();

  const isActive = (href: string) => {
    if (href === "/cast-crew") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarExpanded ? 216 : 80 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 h-screen bg-white flex flex-col border-r border-gray-100 z-40 shadow-sm"
    >
      {/* Toggle Button - Chevron Icon */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-14 w-6 h-6 cursor-pointer bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-all z-50 group border-2 border-white"
        title={sidebarExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
      >
        {sidebarExpanded ? (
          <ChevronLeft size={16} className="transition-all" />
        ) : (
          <ChevronRight size={16} className="transition-all" />
        )}
        <div className="absolute -bottom-8 right-0 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity font-medium">
          {sidebarExpanded ? "Collapse" : "Expand"}
        </div>
      </button>

      <div className="flex flex-col flex-1 overflow-hidden">
        {/* LOGO */}
        <div className={`px-6 pt-6 pb-4 transition-all duration-300 ${sidebarExpanded ? "" : "px-4"}`}>
          <Link href="/">
            {sidebarExpanded ? (
              <Image
                src="/mainlogo.svg"
                alt="CineArtery Logo"
                width={140}
                height={40}
                priority
              />
            ) : (
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center overflow-hidden border border-blue-200">
                 <Image
                  src="/mlogo.jpeg"
                  alt="Logo"
                  width={24}
                  height={24}
                />
              </div>
            )}
          </Link>
        </div>

        {/* MAIN MENU */}
        <nav className="flex-1 px-3 overflow-y-auto scrollbar-hide mt-4">
          <ul className="space-y-2 mb-6">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`text-sm flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                      active
                        ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                        : "text-gray-600 hover:bg-gray-50"
                    } ${!sidebarExpanded ? "justify-center" : ""}`}
                  >
                    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                      <Icon
                        size={active ? 20 : 18}
                        className={`transition-all ${
                          active ? "opacity-100 scale-110" : "opacity-70"
                        }`}
                      />
                    </div>

                    {sidebarExpanded && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="truncate font-medium transition-all"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* BOTTOM CARD */}
      <div className={`px-3 pb-4 mt-auto transition-all duration-300 ${sidebarExpanded ? "" : "opacity-0 scale-90 pointer-events-none h-0 invisible"}`}>
        <div
          className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center shadow-lg"
          style={{
            backgroundImage: "url('/bg.svg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
          <div className="relative z-10 flex flex-col items-center space-y-1">
            <div className="bg-white/20 rounded-2xl p-3 backdrop-blur-sm">
              <Image src="/mlogo.jpeg" alt="Logo" width={24} height={24} />
            </div>
            <h2 className="text-white font-semibold">CineArtery</h2>
            <p className="text-blue-100 text-[10px] leading-tight opacity-90">
              Get access to all features on CineArtery
            </p>
            <button
              onClick={() => router.push("/pricing/cast")}
              className="cursor-pointer mt-3 bg-white text-blue-600 px-5 py-1.5 rounded-xl text-xs font-bold hover:shadow-md transition whitespace-nowrap"
            >
              Get Pro
            </button>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
