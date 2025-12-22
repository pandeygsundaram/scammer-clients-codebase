"use client";
import { useState } from "react";
import {
  Menu,
  X,
  Layers,
  Type,
  Film,
  Image as ImageIcon,
  Heading,
  Palette,
  LayoutList,
  FolderTree,
  User,
  Tag,
} from "lucide-react";

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

const mainNavItems: NavItem[] = [
  { icon: Layers, label: "Overview", href: "#" },
  { icon: Type, label: "Script Writing", href: "#" },
  { icon: Film, label: "Budget", href: "#" },
  { icon: ImageIcon, label: "Schedule", href: "#" },
  { icon: Heading, label: "Seller", href: "#" },
  { icon: Palette, label: "Finance", href: "#" },
  { icon: LayoutList, label: "Agreements", href: "#" },
  { icon: FolderTree, label: "Copyrights", href: "#" },
];

const settingsNavItems: NavItem[] = [
  { icon: User, label: "Audition", href: "#" },
  { icon: Palette, label: "Contact", href: "#" },
  { icon: Tag, label: "Settings", href: "#" },
];

export default function Sidebar({ isCollapsed, setIsCollapsed }: { isCollapsed: boolean, setIsCollapsed: Function }) {
  // const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={`
        h-screen bg-white border-r border-gray-200
        transition-all duration-300 ease-in-out
        flex flex-col
        ${isCollapsed ? "w-20 items-center" : "w-64"}
      `}
    >
      {/* HEADER */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          {!isCollapsed && (
            <>
              <span className="text-lg font-semibold text-gray-900">
                Cine <span className="text-blue-500">Artery</span>
              </span></>
          )}
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={` p-2 rounded-lg hover:bg-blue-600 bg-blue-400 text-white cursor-pointe`}
        >
          {isCollapsed ? <Menu size={20} /> : <X size={20} />}
        </button>
      </div>

      {/* NAV */}
      <nav className="flex-1 px-2 py-4 space-y-1 items-center justify-center">
        {mainNavItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 group"
          >
            <item.icon className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
            {!isCollapsed && (
              <span className="text-sm font-medium">{item.label}</span>
            )}
          </a>
        ))}

        {!isCollapsed && (
          <div className="pt-6 pb-2">
            <h3 className="px-3 text-xs font-semibold text-gray-400 uppercase">
              Settings
            </h3>
          </div>
        )}

        {settingsNavItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 group"
          >
            <item.icon className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
            {!isCollapsed && (
              <span className="text-sm font-medium">{item.label}</span>
            )}
          </a>
        ))}

       {!isCollapsed &&  <div className="relative overflow-hidden rounded-2xl bg-blue-500 p-5 m-4 text-white">
          {/* Decorative blobs */}
          <div className="absolute -top-10 -left-10 h-24 w-24 rounded-full bg-blue-400 opacity-40" />
          <div className="absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-blue-600 opacity-40" />

          <div className="relative flex flex-col items-center text-center">
            {/* Icon */}
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white">
              <svg
                className="h-6 w-6 text-blue-500"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1.2 14.8l-1.4-1.4 2.4-2.4-2.4-2.4 1.4-1.4 3.8 3.8-3.8 3.8z" />
              </svg>
            </div>

            {/* Title */}
            <h3 className="text-lg font-semibold">CineArtery</h3>

            {/* Description */}
            <p className="mt-1 text-sm text-blue-100">
              Get access to all features on upgrade
            </p>

            {/* Button */}
            <button className="mt-4 w-full rounded-lg bg-white py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50">
              Get Pro
            </button>
          </div>
        </div>}

      </nav>

      {/* FOOTER USER */}
      {/* <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
            <User className="w-5 h-5" />
          </div>
        
          {!isCollapsed && (
            <div>
              <p className="text-sm font-medium">Cine Artery</p>
              <p className="text-xs text-gray-500">cineartery@gmail.com</p>
            </div>
          )}
        </div>
      </div> */}
    </aside>
  );
}
