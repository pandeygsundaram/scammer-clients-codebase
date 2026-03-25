// SideBar.tsx
'use client';

  import { useState, useEffect } from 'react';
  import { motion, AnimatePresence } from 'framer-motion';
  import { usePathname } from 'next/navigation';
  import Link from 'next/link';
  import { useRouter } from "next/navigation";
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
    Image as ImageIcon,
    Building2,
    Users,
  } from 'lucide-react';
  import { cn } from '@/lib/utils';
  import { SvgIcon } from '@/components/SvgIcon';
  import { sidebarIcons } from '@/lib/sidebarIcons';
  import { Poppins } from 'next/font/google';
import Image from 'next/image';

  const poppins = Poppins({
    weight: ['400', '500', '600', '700', '800'],
    subsets: ['latin'],
    display: 'swap',
  });

  interface SidebarProps {
    movieId?: string;
    onDepartmentToggle?: (open: boolean) => void;

    submenuOpen: boolean;
    setSubmenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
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
    { icon: Users, label: 'Cast and Crew', hasSubmenu: true, isCastAndCrew: true },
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

  // Cast and Crew submenu items matching Figma design
  const castAndCrewSubmenu = [
    { label: 'Direction Dept', href: '/cast-crew/direction' },
    { label: 'Artist Dept', href: '/cast-crew/artist' },
    { label: 'Camera Dept', href: '/cast-crew/camera' },
    { label: 'Writer Dept', href: '/cast-crew/writer' },
    { label: 'Choreographer Dept', href: '/cast-crew/choreographer' },
    { label: 'Styling Dept', href: '/cast-crew/styling' },
    { label: 'Production Dept', href: '/cast-crew/production' },
    { label: 'Art Dept', href: '/cast-crew/art' },
    { label: 'Editor Dept', href: '/cast-crew/editor' },
  ];

  export function Sidebar({ 
    movieId, 
    onDepartmentToggle,
    submenuOpen,
    setSubmenuOpen,
  }: SidebarProps) {
    const pathname = usePathname();
      const router = useRouter();
    const departmentOpen = submenuOpen;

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
      setSubmenuOpen(newState);  
      // Total width when expanded: 220px (sidebar) + 240px (panel) = 460px
    onDepartmentToggle?.(newState); 
    };

    const toggleFilter = (label: string) => {
      setOpenFilters(prev => ({ ...prev, [label]: !prev[label] }));
    };

    // Auto-open Market Reacher if user is on a media route
    useEffect(() => {
      if (isBudgetActive() && departmentOpen) {
        setOpenFilters(prev => ({ ...prev, 'Market Reacher': true }));
      }
    }, [departmentOpen, pathname]);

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

    const postersSubmenu = {
      category: 'Posters',
      items: [
        { icon: ImageIcon, label: 'Posters', href: getMediaLink('/posters') },
      ]
    };

    const hoardingSubmenu = {
      category: 'Hoarding',
      items: [
        { icon: Building2, label: 'Hoarding', href: getMediaLink('/hoarding') },
      ]
    };

    const publicPresenceSubmenu = {
      category: 'Public Presence',
      items: [
        { icon: Users, label: 'Public Presence', href: getMediaLink('/public-presence') },
      ]
    };

    return (
      <>
        {/* Main Sidebar - Matching Original Width: 220px */}
        <div className={`${poppins.className} fixed left-0 top-0 bottom-0 w-[220px] bg-white dark:bg-[#1A1A2E] border-r border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)] flex flex-col z-30`}>
          {/* Logo - Height: ~54px */}
          <div className="h-[54px] flex items-center justify-center px-5">
            <div className="flex items-center gap-2.5">
             <Image
  src="/cineartery-logo.svg"
  alt="CineArtery"
  width={125}
  height={34}
  priority
  onClick={() => router.push("/")}
  className="h-[34px] w-[124.8px] object-contain cursor-pointer"
  onError={(e) => {
    const target = e.currentTarget as HTMLImageElement;
    target.style.display = "none";
    const textLogo = target.nextElementSibling as HTMLElement | null;
    if (textLogo) textLogo.classList.remove("hidden");
  }}
/>
              {/* Fallback Text Logo */}
              <div className="hidden text-[20px] font-extrabold">
                <span className="text-[#4880FF]">Cine</span>
                <span className="text-[#202224] dark:text-white">Artery</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {/* Main Menu */}
            <div className="space-y-0">
              {mainNavItems.map((item) => (
                <div key={item.href}>
                  {item.label === 'Budget' ? (
                    <button
                      onClick={handleDepartmentToggle}
                      className={cn(
                        "w-full h-[50px] relative group",
                        isBudgetActive() && "bg-transparent"
                      )}
                    >
                      {/* Background */}
                      <div className={cn(
                        "absolute inset-0 flex items-center justify-center",
                        isBudgetActive() && "bg-transparent"
                      )}>
                        <div className={cn(
                          "w-[80%] h-full rounded-[6px] transition-colors",
                          isBudgetActive() 
                            ? "bg-[#4880FF]" 
                            : "bg-white dark:bg-transparent group-hover:bg-[#F3F3F5] dark:group-hover:bg-[#2A2A3E]"
                        )} />
                      </div>

                      {/* Content */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-[80%] flex items-center justify-between px-4">
                          <div className="flex items-center gap-[15px]">
                            <div className={cn(
                              "w-6 h-6",
                              isBudgetActive() && "text-white"
                            )}>
                              <SvgIcon 
                                src={item.icon} 
                                active={isBudgetActive()}
                              />
                            </div>
                            <span className={cn(
                              "text-[14px] font-normal tracking-[0.3px]",
                              isBudgetActive() 
                                ? "text-white" 
                                : "text-[#202224] dark:text-white"
                            )}>
                              {item.label}
                            </span>
                          </div>
                          <ChevronDown className={cn(
                            "w-4 h-4 transition-transform",
                            departmentOpen && "rotate-180",
                            isBudgetActive() ? "text-white" : "text-[#202224] dark:text-white"
                          )} />
                        </div>
                      </div>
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

            {/* Divider */}
            <div className="px-[12px] my-[20px]">
              <div className="h-[1px] bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.08)]" />
            </div>

            {/* PAGES Section */}
            <div className="px-[12px] mb-[20px]">
              <div className="text-[12px] font-medium text-[#202224] dark:text-white opacity-60 tracking-[0.26px] uppercase mb-3 text-center">
                PAGES
              </div>
              <div className="space-y-0">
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

            {/* Divider */}
            <div className="px-0 my-[15px] flex justify-center">
              <div className="h-[1px] w-[240px] bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.08)]" />
            </div>

            {/* Pro Card */}
            <div className="px-[21.75px] mb-[20px]">
              <div className="w-[198.5px] h-[216px] relative rounded-xl overflow-hidden">
                {/* Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#4880FF] to-[#3d6fe6]" />
                
                {/* Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-[39.2px] py-[26.27px]">
                  {/* Logo Icon */}
                  <div className="w-[40px] h-[40px] rounded-[13.34px] bg-white/20 flex items-center justify-center mb-[6.7px]">
                    <div className="w-[24px] h-[24px] rounded-full bg-white/30 flex items-center justify-center">
                      <div className="w-[14px] h-[14px] rounded-full bg-white" />
                    </div>
                  </div>

                  {/* Title */}
                  <div className="text-[16.68px] font-semibold text-white leading-[26.69px] text-center mb-[6.7px]">
                    CineArtery
                  </div>

                  {/* Description */}
                  <div className="text-[10.01px] font-medium text-white/80 leading-[13.34px] text-center mb-[25px]">
                    Get access to all features on tetumbas
                  </div>

                  {/* Button */}
                  <button className="w-[113.4px] h-[33.4px] bg-white rounded-[6.67px] flex items-center justify-center">
                    <span className="text-[13.34px] font-semibold text-[#4880FF] leading-[20.02px]">
                      Get Pro
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Side Panel - Full Panel Style */}
        <AnimatePresence mode="sync">
          {departmentOpen && (
            <motion.div
              className={`${poppins.className} fixed left-[220px] top-0 bottom-0 w-[240px] bg-white dark:bg-[#1A1A2E] border-r border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] z-25 shadow-lg overflow-hidden`}
              initial={{ x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -240, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div className="h-16 border-b border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)]" />
              
              <div className="h-[calc(100vh-64px)] overflow-y-auto scrollbar-hide p-4 pt-4">
                {/* Close Button */}
                <div className="flex justify-end mb-3">
                  <motion.button
                    onClick={handleDepartmentToggle}
                    className="w-9 h-9 bg-[#F3F3F5] dark:bg-[#2A2A3E] border border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] rounded-lg flex items-center justify-center hover:bg-[#E9EBEF] dark:hover:bg-[#3A3A4E] transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Close panel (filters will be preserved)"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#717182]" />
                    <ChevronLeft className="w-4 h-4 text-[#717182] -ml-2" />
                  </motion.button>
                </div>

                {/* All Department Button */}
                <div className="mb-5">
                  <button className="w-full px-4 py-2.5 bg-[#4880FF] text-white rounded-[20px] text-[12px] font-medium hover:bg-[#3d6fe6] transition-colors">
                    All Department (50)
                  </button>
                </div>

                {/* Budget Lists */}
                <div className="mb-6">
                  <div className="text-[12px] font-medium text-[#202224] dark:text-white mb-2 px-1">Budget Lists</div>
                  <button className="w-full flex items-center justify-between px-3 py-1.5 rounded-[20px] bg-[#DEE6F6] dark:bg-[#2A2A3E] hover:bg-[#D0DCF2] dark:hover:bg-[#3A3A4E] transition-colors mb-2">
                    <span className="text-[12px] text-[#202224] dark:text-white font-semibold">Lists Name 1</span>
                    <ChevronDown className="w-6 h-6 text-[#717182]" />
                  </button>
                  
                  <button className="flex items-center gap-2.5 text-[#4880FF] text-[12px] font-semibold hover:text-[#3d6fe6] px-1 mt-2">
                    <Plus className="w-6 h-6" />
                    <span className="tracking-[0.3px]">Add Budget List</span>
                  </button>
                </div>

                {/* Divider */}
                <div className="h-[1px] bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.08)] mb-4" />

                {/* Filter by */}
                <div>
                  <div className="text-[12px] font-medium text-[#404040] dark:text-[#717182] mb-4 px-1">Filter by</div>
                  <div className="space-y-6">
                    {filterItems.map((item) => (
                      <div key={item.label}>
                        <button
                          onClick={() => toggleFilter(item.label)}
                          className="w-full flex items-center justify-between px-3 py-1.5 rounded-[20px] bg-[#DEE6F6] dark:bg-[#2A2A3E] hover:bg-[#D0DCF2] dark:hover:bg-[#3A3A4E] transition-colors"
                        >
                          <span className="text-[12px] text-[#202224] dark:text-white font-semibold flex items-center gap-2.5">
                            <item.icon className="w-6 h-6 text-[#717182]" />
                            {item.label}
                          </span>
                          <ChevronDown className={cn(
                            "w-6 h-6 text-[#717182] transition-transform duration-200",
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
                              {item.isCastAndCrew ? (
                                // Cast and Crew Submenu - Matching CSS styling
                                <div className="mt-4 space-y-2.5">
                                  {castAndCrewSubmenu.map((subItem, index) => (
                                    <Link
                                      key={subItem.href}
                                      href={subItem.href}
                                      className={cn(
                                        "w-full flex items-center gap-2.5 px-3 py-1.5 rounded transition-colors",
                                        isActive(subItem.href)
                                          ? "text-[#4880FF] font-medium"
                                          : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                      )}
                                    >
                                      {/* Icon placeholder (24x24) */}
                                      <div className="w-6 h-6 flex items-center justify-center">
                                        <Users className="w-4 h-4 text-[#717182]" />
                                      </div>
                                      <span className="text-[12px]">{subItem.label}</span>
                                    </Link>
                                  ))}
                                </div>
                              ) : item.isMarketReacher ? (
                                <div className="space-y-4 mt-4">
                                  {/* Print Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {printMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {printMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Broadcast Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {broadcastMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {broadcastMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Web Portals */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {webPortalsSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {webPortalsSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Social Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {socialMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {socialMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Transit Media */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {transitMediaSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {transitMediaSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Posters */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {postersSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {postersSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Hoarding */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {hoardingSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {hoardingSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Public Presence */}
                                  <div>
                                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                      {publicPresenceSubmenu.category}
                                    </div>
                                    <div className="space-y-2.5">
                                      {publicPresenceSubmenu.items.map((subItem) => (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className={cn(
                                            "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                            isActive(subItem.href)
                                              ? "text-[#4880FF] font-medium"
                                              : "text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]"
                                          )}
                                        >
                                          <div className="w-6 h-6 flex items-center justify-center">
                                            <subItem.icon className="w-4 h-4 text-[#717182]" />
                                          </div>
                                          {subItem.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ) : item.label === 'Rental' ? (
                                <div className="space-y-2.5 mt-4">
                                  {rentalSubmenu.map((sub) => (
                                    <Link
                                      key={sub.href}
                                      href={sub.href}
                                      className={cn(
                                        "flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors",
                                        isActive(sub.href)
                                          ? "text-[#4880FF] font-medium"
                                          : "text-[#717182] hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E] hover:text-[#202224] dark:hover:text-white"
                                      )}
                                    >
                                      <div className="w-6 h-6 flex items-center justify-center">
                                        <sub.icon className="w-4 h-4" />
                                      </div>
                                      {sub.label}
                                    </Link>
                                  ))}
                                </div>
                              ) : (
                                <div className="py-2 px-3 text-[12px] text-[#717182] mt-2">
                                  No items available
                                </div>
                              )}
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
        className="w-full h-[50px] relative block group"
      >
        {/* Background */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={cn(
            "w-[80%] h-full rounded-[6px] transition-colors",
            active 
              ? "bg-[#4880FF]" 
              : "bg-white dark:bg-transparent group-hover:bg-[#F3F3F5] dark:group-hover:bg-[#2A2A3E]"
          )} />
        </div>

        {/* Content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[80%] flex items-center gap-[15px] px-4">
            <div className={cn(
              "w-6 h-6",
              active && "text-white"
            )}>
              <SvgIcon 
                src={icon} 
                active={active}
              />
            </div>
            <span className={cn(
              "text-[14px] font-normal tracking-[0.3px]",
              active 
                ? "text-white" 
                : "text-[#202224] dark:text-white"
            )}>
              {label}
            </span>
          </div>
        </div>
      </Link>
    );
  }
