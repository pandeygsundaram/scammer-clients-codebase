"use client";

import { motion } from "framer-motion";
import {
  LayoutGrid,
  Briefcase,
  Monitor,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";


const navItems = [
  { name: "Overview", icon: LayoutGrid, href: "/overview" },
  { name: "Workspace", icon: Briefcase, href: "/workspace", active: true },
  { name: "Digital Platforms", icon: Monitor, href: "/digital-platforms" },
  { name: "Orders & Invoices", icon: FileText, href: "/orders" },
  { name: "Payments", icon: CreditCard, href: "/payments" },
  { name: "Reports", icon: BarChart3, href: "/reports" },
  { name: "Account Settings", icon: Settings, href: "/settings" },
];

export default function WorkspaceSidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/auth/login" });
  };


  return (
    <aside className="w-52 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 min-h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">News Agency</h1>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item, index) => {
          const isActive = pathname === item.href || item.active;

          return (
            <Link key={item.name} href={item.href}>
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 4 }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-left text-sm ${
                  isActive
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.name}</span>
              </motion.button>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-2">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </div>
          <div className="w-10 h-5 bg-gray-200 dark:bg-gray-700 rounded-full relative">
            <motion.div
              className="absolute top-0.5 left-0.5 w-4 h-4 bg-white dark:bg-gray-300 rounded-full shadow"
              animate={{ x: theme === 'dark' ? 20 : 0 }}
            />
          </div>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
