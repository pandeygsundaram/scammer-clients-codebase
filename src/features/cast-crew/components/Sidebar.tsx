"use client";

import Link from "next/link";
import { SidebarTrialCard } from "@/components/layout/nav/SidebarTrialCard";
import { usePathname, useRouter } from "next/navigation";
import {
  House,
  Folder,
  Briefcase,
  MessageSquare,
  Calendar,
  Settings,
} from "lucide-react";
import Image from "next/image";

/* -------------------- MENU CONFIG (YOUR ORIGINAL LOGIC) -------------------- */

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

  const isActive = (href: string) => {
    if (href === "/cast-crew") {
      return pathname === href; // exact match only
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col border-r border-gray-100 z-40">
      {/* === TOP SECTION === */}
      <div className="flex flex-col flex-1">
        {/* LOGO */}
        <div className="px-6 pt-6 pb-4">
          <Link href="/">
            <Image
              src="/mainlogo.svg"
              alt="CineArtery Logo"
              width={140}
              height={40}
            />
          </Link>
        </div>

        {/* MAIN MENU */}
        <nav className="flex-1 px-4 overflow-y-auto">
          <ul className="space-y-1 mb-6">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                      active
                        ? "bg-blue-100 text-blue-600 font-medium"
                        : "text-gray-700 hover:bg-blue-50"
                    }`}
                  >
                    {/* ICON */}
                    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                      <Icon
                        size={18}
                        className={`transition ${
                          active ? "opacity-100" : "opacity-70"
                        }`}
                      />
                    </div>

                    {/* LABEL */}
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Trial / upgrade card - shared with the producer sidebar. */}
      <div className="mt-auto p-3">
        <SidebarTrialCard collapsed={false} />
      </div>
    </aside>
  );
}
