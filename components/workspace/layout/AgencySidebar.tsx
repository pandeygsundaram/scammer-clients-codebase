  // components/workspace/layout/AgencySidebar.tsx
  'use client';

  import { useState } from 'react';
  import Link from 'next/link';
  import { usePathname } from 'next/navigation';
  import {
    Home,
    ShoppingCart,
    CreditCard,
    FileText,
    MessageSquare,
    Calendar,
    Settings,
    Menu,
  } from 'lucide-react';
  import { cn } from '@/lib/utils';

  export function AgencySidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const isActive = (path: string) => pathname === path || pathname.startsWith(path);

    const workspaceItems = [
      { icon: ShoppingCart, label: 'Orders', href: '/marketing/agency/orders', active: true },
      { icon: CreditCard, label: 'Payments', href: '/marketing/agency/payments' },
      { icon: FileText, label: 'Reports', href: '/marketing/agency/reports' },
    ];

    const pagesItems = [
      { icon: MessageSquare, label: 'Messages', href: '/marketing/agency/messages' },
      { icon: Calendar, label: 'Calendar', href: '/marketing/agency/calendar' },
      { icon: Settings, label: 'Settings', href: '/marketing/agency/settings' },
    ];

    return (
      <>
        {/* Sidebar */}
        <div className="fixed left-0 top-0 bottom-0 w-[200px] bg-white border-r border-gray-200 flex flex-col z-30">
          {/* Logo & Menu */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-gray-200">
            <Link href="/marketing/agency" className="flex items-center gap-2">
              <span className="text-xl font-bold">
                <span className="text-blue-600">Cine</span>
                <span className="text-gray-900">Artery</span>
              </span>
            </Link>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-4 px-3">
            {/* Overview */}
            <Link
              href="/marketing/agency/overview"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium mb-6",
                isActive('/marketing/agency/overview')
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              <Home className="w-5 h-5" />
              <span>Overview</span>
            </Link>

            {/* Workspace Section */}
            <div className="mb-6">
              <div className="px-3 mb-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Workspace
                </span>
              </div>
              <div className="space-y-1">
                {workspaceItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                      item.active || isActive(item.href)
                        ? "bg-blue-600 text-white"
                        : "text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Pages Section */}
            <div>
              <div className="px-3 mb-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  PAGES
                </span>
              </div>
              <div className="space-y-1">
                {pagesItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                      isActive(item.href)
                        ? "bg-gray-100 text-gray-900"
                        : "text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* CineArtery Pro Card */}
          <div className="p-4 border-t border-gray-200">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-4 text-white">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mb-3">
                <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center">
                  <div className="w-3.5 h-3.5 bg-white rounded-full" />
                </div>
              </div>
              <div className="font-bold text-sm mb-1">CineArtery</div>
              <div className="text-xs text-white/90 mb-3 leading-relaxed">
                Get access to all features on cileartery
              </div>
              <button className="w-full bg-white text-blue-600 rounded-lg py-2 text-xs font-semibold hover:bg-white/90 transition-colors">
                Get Pro
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }