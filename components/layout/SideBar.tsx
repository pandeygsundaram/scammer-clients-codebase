'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronLeft,
  Film,
  Plus,
  Radio,
  Tv,
  Newspaper,
  BookOpen,
  Youtube,
  Package,
  MapPin,
  Car,
  Box,
  Share2,
  Instagram,
  Bus,
  Image,
  Building2,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SvgIcon } from '@/components/SvgIcon';
import { sidebarIcons } from '@/lib/sidebarIcons';

interface SidebarProps {
  movieId?: string;
  onDepartmentToggle?: (isOpen: boolean) => void;
}

const mainNavItems = [
  { icon: sidebarIcons.overview, label: 'Overview', href: '/overview' },
  { icon: sidebarIcons.scriptWriting, label: 'Script writing', href: '/script-writing' },
  { icon: sidebarIcons.breakdown, label: 'Breakdown', href: '/breakdown' },
  { icon: sidebarIcons.budget, label: 'Budget', href: '/newspaper', hasSubmenu: true },
  { icon: sidebarIcons.schedule, label: 'Schedule', href: '/schedule' },
  { icon: sidebarIcons.seller, label: 'Seller', href: '/seller' },
  { icon: sidebarIcons.finance, label: 'Finance', href: '/finance' },
  { icon: sidebarIcons.agreement, label: 'Agreement', href: '/agreement' },
  { icon: sidebarIcons.copyrights, label: 'Copyrights', href: '/copyrights' },
];

const pagesNavItems = [
  { icon: sidebarIcons.audition, label: 'Audition', href: '/audition' },
  { icon: sidebarIcons.calendar, label: 'Calendar', href: '/calendar' },
  { icon: sidebarIcons.contacts, label: 'Contacts', href: '/contacts' },
  { icon: sidebarIcons.settings, label: 'Settings', href: '/settings' },
];

const filterItems = [
  { icon: Package, label: 'Pre Builder', hasSubmenu: true },
  { icon: Package, label: 'Post Builder', hasSubmenu: true },
  { icon: Film, label: 'Rental', hasSubmenu: true },
  { icon: MapPin, label: 'Market Reacher', hasSubmenu: true, isMarketReacher: true },
];

const rentalSubmenu = [
  { icon: Package, label: 'Equipment', href: '/rental/equipment' },
  { icon: Film, label: 'Studio', href: '/rental/studio' },
  { icon: MapPin, label: 'Location', href: '/rental/location' },
  { icon: Car, label: 'Vehicles', href: '/rental/vehicles' },
  { icon: Box, label: 'Props', href: '/rental/props' },
];

export function Sidebar({ movieId, onDepartmentToggle }: SidebarProps) {
  const pathname = usePathname();
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});

  const isActive = (path: string) => pathname === path;
  
  // Check if any submenu item is active
  const isBudgetActive = () => {
    return pathname.includes('/newspaper') || 
           pathname.includes('/magazines') || 
           pathname.includes('/radio-ad') || 
           pathname.includes('/tv-ad') || 
           pathname.includes('/web-portals') ||
           pathname.includes('/social-media') ||
           pathname.includes('/transit-media') ||
           pathname.includes('/posters') ||
           pathname.includes('/hoarding') ||
           pathname.includes('/public-presence');
  };

  const handleDepartmentToggle = () => {
    const newState = !departmentOpen;
    setDepartmentOpen(newState);
    onDepartmentToggle?.(newState);
  };

  const toggleFilter = (label: string) => {
    setOpenFilters(prev => ({ ...prev, [label]: !prev[label] }));
  };

  // Helper function to build media links
  const getMediaLink = (path: string) => {
    return movieId ? `/script/${movieId}${path}` : path;
  };

  // Build dynamic submenus based on movieId
  const printMediaSubmenu = {
    category: 'Print Media',
    items: [
      { icon: Newspaper, label: 'Newspaper', href: getMediaLink('/print-media/newspaper') },
      { icon: BookOpen, label: 'Magazines', href: getMediaLink('/print-media/magazines') },
    ]
  };

  const broadcastMediaSubmenu = {
    category: 'Broadcast Media',
    items: [
      { icon: Radio, label: 'Radio', href: getMediaLink('/broadcast-media/radio-ad') },
      { icon: Tv, label: 'TV', href: getMediaLink('/broadcast-media/tv-ad') },
    ]
  };

  const webPortalsSubmenu = {
    category: 'Web Portals',
    items: [
      { icon: Youtube, label: 'Web Portals', href: getMediaLink('/web-portals') },
    ]
  };

  const socialMediaSubmenu = {
    category: 'Social Media',
    items: [
      { icon: Instagram, label: 'Social Media', href: getMediaLink('/social-media') },
    ]
  };

  const transitMediaSubmenu = {
    category: 'Transmit Media',
    items: [
      { icon: Bus, label: 'Transmission Media', href: getMediaLink('/transit-media') },
    ]
  };

  // NEW: Posters Submenu
  const postersSubmenu = {
    category: 'Posters',
    items: [
      { icon: Image, label: 'Posters', href: getMediaLink('/posters') },
    ]
  };

  // NEW: Hoarding Submenu
  const hoardingSubmenu = {
    category: 'Hoarding',
    items: [
      { icon: Building2, label: 'Hoarding', href: getMediaLink('/hoarding') },
    ]
  };

  // NEW: Public Presence Submenu
  const publicPresenceSubmenu = {
    category: 'Public Presence',
    items: [
      { icon: Users, label: 'Public Presence', href: getMediaLink('/public-presence') },
    ]
  };

  return (
    <>
      {/* Main Sidebar */}
      <div className="fixed left-0 top-0 bottom-0 w-[220px] bg-white dark:bg-sidebar-bg border-r border-sidebar-border flex flex-col z-30">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <Link href={'/'} className="text-lg font-bold text-foreground">CineArtery</Link>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-4 scrollbar-hide">
          {/* Main Menu */}
          <div className="space-y-1 mb-6">
            {mainNavItems.map((item) => (
              <div key={item.href}>
                {item.label === 'Budget' ? (
                  <button
                    onClick={handleDepartmentToggle}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all text-sm font-medium",
                      isBudgetActive()
                        ? "bg-blue-100 text-blue-600"
                        : "text-gray-700 hover:bg-blue-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <SvgIcon src={item.icon} active={isBudgetActive()} />
                      <span>{item.label}</span>
                    </div>
                    <ChevronDown className={cn(
                      "w-4 h-4 transition-transform",
                      departmentOpen && "rotate-180"
                    )} />
                  </button>
                ) : (
                  <NavItem
                    icon={item.icon}
                    label={item.label}
                    href={item.href}
                    active={isActive(item.href)}
                  />
                )}
              </div>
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
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-4 text-white">
              <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center mb-2">
                <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center">
                  <div className="w-3.5 h-3.5 bg-white rounded-full" />
                </div>
              </div>
              <div className="font-bold text-sm mb-1">CineArtery Pro</div>
              <div className="text-xs text-white/90 mb-3 leading-relaxed">
                Get access to all features on CineArtery
              </div>
              <button className="w-full bg-white text-blue-600 rounded-lg py-2 text-xs font-semibold hover:bg-white/90 transition-colors">
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Side Panel */}
      <AnimatePresence mode="sync">
        {departmentOpen && (
          <motion.div
            className="fixed left-[220px] top-0 bottom-0 w-[260px] bg-white dark:bg-[hsl(var(--panel-bg))] border-r border-border z-25 shadow-lg overflow-hidden"
            initial={{ x: -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -260, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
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
                <button className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                  All Department (50)
                </button>
              </div>

              {/* Budget Lists */}
              <div className="mb-5">
                <div className="text-xs font-semibold text-foreground mb-2 px-1">Budget Lists</div>
                <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors mb-2">
                  <span className="text-sm text-foreground font-medium">Lists Name 1</span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
                
                <button className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700 px-3 mt-2">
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
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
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
                                  {/* Print Media */}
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
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Broadcast Media */}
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
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Web Portals */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {webPortalsSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {webPortalsSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Social Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {socialMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {socialMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Transit Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {transitMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {transitMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* NEW: Posters */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {postersSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {postersSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* NEW: Hoarding */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {hoardingSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {hoardingSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
                                          )}
                                        >
                                          <subItem.icon className="w-3.5 h-3.5" />
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* NEW: Public Presence */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                      {publicPresenceSubmenu.category}
                                    </div>
                                    <div className="space-y-1">
                                      {publicPresenceSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                                            isActive(subItem.href)
                                              ? "text-blue-600 bg-blue-100 font-medium"
                                              : "text-gray-700 hover:bg-gray-50"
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
                                          ? "text-blue-600 bg-blue-100 font-medium"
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
  icon: string;
  label: string;
  href: string;
  active: boolean;
}

function NavItem({ icon, label, href, active }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium",
        active
          ? "bg-blue-100 text-blue-600"
          : "text-gray-700 hover:bg-blue-50"
      )}
    >
      <SvgIcon src={icon} active={active} />
      <span>{label}</span>
    </Link>
  );
}