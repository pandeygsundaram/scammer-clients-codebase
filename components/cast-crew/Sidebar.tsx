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
} from "lucide-react";
import Image from "next/image";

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

export default function CastCrewSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="w-[220px] bg-white flex flex-col h-screen fixed left-0 top-0 border-r border-gray-100 z-50">
      {/* Logo */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-100">
        <Link href="/">
          <div className="text-xl font-bold">
            <span className="text-blue-600">Cine</span>
            <span className="text-gray-800">Artery</span>
          </div>
        </Link>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-4">
        <ul className="space-y-1 my-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`text-sm flex items-center gap-3 p-2.5 rounded-lg transition-colors
                  ${
                    active
                      ? "bg-blue-100 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-blue-50"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* === BOTTOM CARD === */}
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
            <div className="bg-white/20 rounded-2xl p-3">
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
              className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition"
            >
              Get Pro
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
