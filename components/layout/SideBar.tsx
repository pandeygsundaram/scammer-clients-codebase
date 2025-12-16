import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Home,
  PenTool,
  LayoutGrid,
  Target,
  Calendar as CalendarIcon,
  ShoppingCart,
  Percent,
  FileText,
  Copyright,
  Mic,
  Users,
  Settings,
  ChevronDown,
  ChevronLeft,
  Film,
  Package,
  MapPin,
  Car,
  Box,
  Plus,
  Radio,
  Tv,
  Newspaper,
  BookOpen,
  Youtube,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  onDepartmentToggle?: (isOpen: boolean) => void;
}

const mainNavItems = [
  { icon: Home, label: 'Overview', href: '/overview' },
  { icon: PenTool, label: 'Script writing', href: '/script-writing' },
  { icon: LayoutGrid, label: 'Breakdown', href: '/breakdown' },
  { icon: Target, label: 'Budget', href: '/newspaper' },
  { icon: CalendarIcon, label: 'Schedule', href: '/schedule' },
  { icon: ShoppingCart, label: 'Seller', href: '/seller' },
  { icon: Percent, label: 'Finance', href: '/finance' },
  { icon: FileText, label: 'Agreement', href: '/agreement' },
  { icon: Copyright, label: 'Copyrights', href: '/copyrights' },
];

const pagesNavItems = [
  { icon: Mic, label: 'Audition', href: '/audition' },
  { icon: CalendarIcon, label: 'Calendar', href: '/calendar' },
  { icon: Users, label: 'Contacts', href: '/contacts' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

const filterItems = [
  { icon: Package, label: 'Pre Builder', hasSubmenu: true },
  { icon: Package, label: 'Post Builder', hasSubmenu: true },
  { icon: Film, label: 'Rental', hasSubmenu: true },
  { icon: FileText, label: 'Documentation', hasSubmenu: true },
  { icon: MapPin, label: 'Market Reacher', hasSubmenu: true, isMarketReacher: true },
];

const rentalSubmenu = [
  { icon: Package, label: 'Equipment', href: '/rental/equipment' },
  { icon: Film, label: 'Studio', href: '/rental/studio' },
  { icon: MapPin, label: 'Location', href: '/rental/location' },
  { icon: Car, label: 'Vehicles', href: '/rental/vehicles' },
  { icon: Box, label: 'Props', href: '/rental/props' },
];

const printMediaSubmenu = {
  category: 'Print Media',
  items: [
    { icon: Newspaper, label: 'Newspaper', href: '/newspaper' },
    { icon: BookOpen, label: 'Magazines', href: '/magazines' },
  ]
};

const broadcastMediaSubmenu = {
  category: 'Broadcast Media',
  items: [
    { icon: Radio, label: 'Radio', href: '/radio-ad' },
    { icon: Tv, label: 'TV', href: '/tv-ad' },
  ]
};

const ottStreamingSubmenu = {
  category: 'OTT Streaming Advertisements',
  items: [
    { icon: Youtube, label: 'OTT Streaming Ads', href: '/ott-streaming' },
  ]
};

export function Sidebar({ onDepartmentToggle }: SidebarProps) {
  const pathname = usePathname();
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});

  const isActive = (path: string) => pathname === path;

  const handleDepartmentToggle = () => {
    const newState = !departmentOpen;
    setDepartmentOpen(newState);
    onDepartmentToggle?.(newState);
  };

  const toggleFilter = (label: string) => {
    setOpenFilters(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {/* Main Sidebar */}
      <div className="fixed left-0 top-0 bottom-0 w-[220px] bg-white dark:bg-sidebar-bg border-r border-sidebar-border flex flex-col z-30">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <Film className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">CineArtery</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-4 scrollbar-hide">
          {/* Toggle Button */}
          <motion.button
            onClick={handleDepartmentToggle}
            className="w-full mb-4 px-4 py-2.5 bg-secondary/60 border border-border rounded-lg flex items-center justify-center gap-2 hover:bg-secondary transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <LayoutGrid className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              {departmentOpen ? 'Close' : 'Departments'}
            </span>
          </motion.button>

          {/* Main Menu */}
          <div className="space-y-1 mb-6">
            {mainNavItems.map((item) => (
              <NavItem
                key={item.href}
                icon={item.icon}
                label={item.label}
                href={item.href}
                active={isActive(item.href)}
              />
            ))}
          </div>

          {/* PAGES Section */}
          <div className="mb-6">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3">
              PAGES
            </div>
            <div className="space-y-1">
              {pagesNavItems.map((item) => (
                <NavItem
                  key={item.href}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                  active={isActive(item.href)}
                />
              ))}
            </div>
          </div>

          {/* Pro Card */}
          <div className="mx-1 mt-auto">
            <div className="bg-gradient-to-br from-primary to-primary/90 rounded-xl p-4 text-primary-foreground">
              <div className="w-9 h-9 bg-primary-foreground/20 rounded-full flex items-center justify-center mb-2">
                <div className="w-6 h-6 bg-primary-foreground/30 rounded-full flex items-center justify-center">
                  <div className="w-3.5 h-3.5 bg-primary-foreground rounded-full" />
                </div>
              </div>
              <div className="font-bold text-sm mb-1">CineArtery Pro</div>
              <div className="text-xs text-primary-foreground/80 mb-3 leading-relaxed">
                Get access to all features on CineArtery
              </div>
              <button className="w-full bg-primary-foreground text-primary rounded-lg py-2 text-xs font-semibold hover:bg-primary-foreground/90 transition-colors">
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Side Panel - Now above TopBar with z-25 */}
      <AnimatePresence mode="sync">
        {departmentOpen && (
          <motion.div
            className="fixed left-[220px] top-0 bottom-0 w-[260px] bg-white dark:bg-[hsl(var(--panel-bg))] border-r border-border z-25 shadow-lg overflow-hidden"
            initial={{ x: -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -260, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Top spacer for fixed header */}
            <div className="h-16 border-b border-border" />
            
            <div className="h-[calc(100vh-64px)] overflow-y-auto scrollbar-hide p-4 pt-4">
              {/* Close Button */}
              <div className="flex justify-end mb-3">
                <motion.button
                  onClick={handleDepartmentToggle}
                  className="w-9 h-9 bg-secondary/80 border border-border rounded-lg flex items-center justify-center hover:bg-secondary transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                  <ChevronLeft className="w-4 h-4 text-muted-foreground -ml-2" />
                </motion.button>
              </div>

              {/* All Department Button */}
              <div className="mb-5">
                <button className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">
                  All Department (50)
                </button>
              </div>

              {/* Budget Lists */}
              <div className="mb-5">
                <div className="text-xs font-semibold text-foreground mb-2 px-1">Budget Lists</div>
                <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-blue-100/30 hover:bg-secondary transition-colors mb-2">
                  <span className="text-sm text-foreground font-medium">Lists Name 1</span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
                
                <button className="flex items-center gap-2 text-primary text-sm font-medium hover:text-primary/80 px-3 mt-2">
                  <Plus className="w-4 h-4" />
                  Add Budget List
                </button>
              </div>

              {/* Filter by */}
              <div>
                <div className="text-xs font-semibold text-foreground mb-2 px-1">Filter by</div>
                <div className="space-y-1.5">
                  {filterItems.map((item) => (
                    <div key={item.label}>
                      <button
                        onClick={() => toggleFilter(item.label)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-blue-100/30 hover:bg-secondary transition-colors"
                      >
                        <span className="text-sm text-foreground font-medium flex items-center gap-2.5">
                          <item.icon className="w-4 h-4 text-muted-foreground" />
                          {item.label}
                        </span>
                        <ChevronDown className={cn(
                          "w-3.5 h-3.5 text-muted-foreground transition-transform duration-200",
                          openFilters[item.label] && "rotate-180"
                        )} />
                      </button>

                      {/* Submenu */}
                      <AnimatePresence>
                        {openFilters[item.label] && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="ml-2 mt-1.5 pl-4 border-l-2 border-border">
                              {item.isMarketReacher ? (
                                <div className="space-y-3 py-1.5">
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {printMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {printMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-primary bg-primary/10 font-medium"
                                              : "text-primary hover:bg-primary/5"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {broadcastMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {broadcastMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-primary bg-primary/10 font-medium"
                                              : "text-primary hover:bg-primary/5"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {ottStreamingSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {ottStreamingSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-primary bg-primary/10 font-medium"
                                              : "text-primary hover:bg-primary/5"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ) : item.label === 'Rental' ? (
                                <div className="space-y-1 py-1.5">
                                  {rentalSubmenu.map((sub) => (
                                    <Link
                                      key={sub.href}
                                      href={sub.href}
                                      className={cn(
                                        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                        isActive(sub.href)
                                          ? "text-primary bg-primary/10 font-medium"
                                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                                      )}
                                    >
                                      <sub.icon className="w-3.5 h-3.5" />
                                      {sub.label}
                                    </Link>
                                  ))}
                                </div>
                              ) : (
                                <div className="py-2 px-3 text-sm text-muted-foreground">
                                  No items available
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  href: string;
  active: boolean;
}

function NavItem({ icon: Icon, label, href, active }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium",
        active
          ? "bg-sidebar-active text-sidebar-text-active"
          : "text-sidebar-text hover:bg-sidebar-hover hover:text-foreground"
      )}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span>{label}</span>
    </Link>
  );
}