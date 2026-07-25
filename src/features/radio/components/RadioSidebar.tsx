// components/radio/RadioSidebar.tsx - 200px WIDTH
'use client';

import Link from 'next/link';
import { SidebarTrialCard } from "@/components/layout/nav/SidebarTrialCard";
import { usePathname } from 'next/navigation';
import { Home, Briefcase, FileText, CreditCard, BarChart3, Settings, Crown } from 'lucide-react';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/workspace', label: 'Workspace', icon: Briefcase },
  { href: '/orders', label: 'Orders & Invoices', icon: FileText },
  { href: '/payments', label: 'Payments', icon: CreditCard },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function RadioSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[250px] bg-white border-r border-gray-200 flex flex-col z-30">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-gray-200">
        <Link href="/" className="flex items-center gap-0.5">
          <span className="text-blue-600 font-bold text-xl">Cine</span>
          <span className="text-gray-800 font-bold text-xl">Artery</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-5">
        <div className="px-4">
          {/* Dashboard - separate from PAGES */}
          <Link
            href="/"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-4 ${
              pathname === '/'
                ? 'bg-blue-600 text-white font-medium'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Home className="w-5 h-5 flex-shrink-0" />
            <span>Dashboard</span>
          </Link>

          {/* PAGES Section */}
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
            PAGES
          </div>
          <div className="space-y-1">
            {menuItems.slice(1).map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || 
                              (item.href === '/workspace' && pathname?.includes('workspace')) ||
                              (item.href === '/workspace' && pathname?.includes('radio'));
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Trial / upgrade card - shared with the producer sidebar. */}
      <SidebarTrialCard collapsed={false} />
    </aside>
  );
}
