'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  ChevronLeft,
  Plus,
  Film,
  Package,
  MapPin,
  Car,
  Box,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Poppins } from 'next/font/google';

const poppins = Poppins({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
});

export type SubmenuLinkItem = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
};

export type SubmenuGroup = {
  category: string;
  items: SubmenuLinkItem[];
};

type FilterItem =
  | { icon: React.ComponentType<{ className?: string }>; label: string; isCastAndCrew?: true }
  | { icon: React.ComponentType<{ className?: string }>; label: string; isMarketReacher?: true }
  | { icon: React.ComponentType<{ className?: string }>; label: string }; // rental or others

export interface BudgetSubmenuPanelProps {
  /** open/close state */
  open: boolean;

  /** close handler */
  onClose: () => void;

  /** current movieId already applied to links before passing */
  marketReacherGroups: SubmenuGroup[];

  /** Rental links (static) */
  rentalItems: SubmenuLinkItem[];

  /** Cast & crew links */
  castAndCrewItems: { label: string; href: string }[];

  /** Optional: if you want to auto-open Market Reacher when on media routes */
  autoOpenMarketReacher?: boolean;

  /** Optional: which label should be auto-opened */
  marketReacherLabel?: string; // default "Market Reacher"
}

const defaultFilterItems: FilterItem[] = [
  { icon: Users, label: 'Cast and Crew', isCastAndCrew: true },
  { icon: Film, label: 'Rental' },
  { icon: MapPin, label: 'Market Reacher', isMarketReacher: true },
];

export function BudgetSubmenuPanel({
  open,
  onClose,
  marketReacherGroups,
  rentalItems,
  castAndCrewItems,
  autoOpenMarketReacher = true,
  marketReacherLabel = 'Market Reacher',
}: BudgetSubmenuPanelProps) {
  const pathname = usePathname();
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});

  const isActive = (path: string) => pathname === path;

  const toggleFilter = (label: string) => {
    setOpenFilters((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  // Optional: auto-open Market Reacher when on media routes AND panel is open
  useEffect(() => {
    if (!autoOpenMarketReacher || !open) return;

    const isMediaRoute =
      pathname.includes('/print-media') ||
      pathname.includes('/broadcast-media') ||
      pathname.includes('/web-portals') ||
      pathname.includes('/social-media') ||
      pathname.includes('/transit-media') ||
      pathname.includes('/posters') ||
      pathname.includes('/hoarding') ||
      pathname.includes('/public-presence');

    if (isMediaRoute) {
      setOpenFilters((prev) => ({ ...prev, [marketReacherLabel]: true }));
    }
  }, [open, pathname, autoOpenMarketReacher, marketReacherLabel]);

  return (
    <AnimatePresence mode="sync">
      {open && (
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
                onClick={onClose}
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
              <div className="text-[12px] font-medium text-[#202224] dark:text-white mb-2 px-1">
                Budget Lists
              </div>

              <button className="w-full flex items-center justify-between px-3 py-1.5 rounded-[20px] bg-[#DEE6F6] dark:bg-[#2A2A3E] hover:bg-[#D0DCF2] dark:hover:bg-[#3A3A4E] transition-colors mb-2">
                <span className="text-[12px] text-[#202224] dark:text-white font-semibold">
                  Lists Name 1
                </span>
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
              <div className="text-[12px] font-medium text-[#404040] dark:text-[#717182] mb-4 px-1">
                Filter by
              </div>

              <div className="space-y-6">
                {defaultFilterItems.map((item) => (
                  <div key={item.label}>
                    <button
                      onClick={() => toggleFilter(item.label)}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-[20px] bg-[#DEE6F6] dark:bg-[#2A2A3E] hover:bg-[#D0DCF2] dark:hover:bg-[#3A3A4E] transition-colors"
                    >
                      <span className="text-[12px] text-[#202224] dark:text-white font-semibold flex items-center gap-2.5">
                        <item.icon className="w-6 h-6 text-[#717182]" />
                        {item.label}
                      </span>
                      <ChevronDown
                        className={cn(
                          'w-6 h-6 text-[#717182] transition-transform duration-200',
                          openFilters[item.label] && 'rotate-180'
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {openFilters[item.label] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          {/* Cast & Crew */}
                          {'isCastAndCrew' in item && item.isCastAndCrew ? (
                            <div className="mt-4 space-y-2.5">
                              {castAndCrewItems.map((sub) => (
                                <Link
                                  key={sub.href}
                                  href={sub.href}
                                  className={cn(
                                    'w-full flex items-center gap-2.5 px-3 py-1.5 rounded transition-colors',
                                    isActive(sub.href)
                                      ? 'text-[#4880FF] font-medium'
                                      : 'text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]'
                                  )}
                                >
                                  <div className="w-6 h-6 flex items-center justify-center">
                                    <Users className="w-4 h-4 text-[#717182]" />
                                  </div>
                                  <span className="text-[12px]">{sub.label}</span>
                                </Link>
                              ))}
                            </div>
                          ) : 'isMarketReacher' in item && item.isMarketReacher ? (
                            /* Market Reacher Groups */
                            <div className="space-y-4 mt-4">
                              {marketReacherGroups.map((group) => (
                                <div key={group.category}>
                                  <div className="px-2 py-1.5 text-[11px] font-medium text-[#B3B3B3] uppercase tracking-wider">
                                    {group.category}
                                  </div>
                                  <div className="space-y-2.5">
                                    {group.items.map((subItem) => (
                                      <Link
                                        key={subItem.label}
                                        href={subItem.href}
                                        className={cn(
                                          'flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors',
                                          isActive(subItem.href)
                                            ? 'text-[#4880FF] font-medium'
                                            : 'text-[#202224] dark:text-white hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E]'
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
                              ))}
                            </div>
                          ) : (
                            /* Rental */
                            <div className="space-y-2.5 mt-4">
                              {rentalItems.map((sub) => (
                                <Link
                                  key={sub.href}
                                  href={sub.href}
                                  className={cn(
                                    'flex items-center gap-2.5 px-3 py-1.5 rounded text-[12px] transition-colors',
                                    isActive(sub.href)
                                      ? 'text-[#4880FF] font-medium'
                                      : 'text-[#717182] hover:bg-[#F3F3F5] dark:hover:bg-[#2A2A3E] hover:text-[#202224] dark:hover:text-white'
                                  )}
                                >
                                  <div className="w-6 h-6 flex items-center justify-center">
                                    <sub.icon className="w-4 h-4" />
                                  </div>
                                  {sub.label}
                                </Link>
                              ))}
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
  );
}

/** Optional helper exports if you want */
export const defaultRentalItems: SubmenuLinkItem[] = [
  { icon: Package, label: 'Equipment', href: '/rental/equipment' },
  { icon: Film, label: 'Studio', href: '/rental/studio' },
  { icon: MapPin, label: 'Location', href: '/rental/location' },
  { icon: Car, label: 'Vehicles', href: '/rental/vehicles' },
  { icon: Box, label: 'Props', href: '/rental/props' },
];
