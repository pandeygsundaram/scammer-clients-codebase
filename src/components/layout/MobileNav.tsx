'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useCartStore } from "@/store/useCartStore";
import { CartDrawer } from '@/features/newspaper/components/CartDrawer';
import {
  Home,
  Newspaper,
  Radio,
  Tv,
  TrendingUp,
  Package,
  Gift,
  Users,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const mainNavItems = [
  { icon: Home, label: 'Overview', href: '/overview' },
  { icon: Newspaper, label: 'Newspaper', href: '/newspaper', active: true },
  { icon: Radio, label: 'Radio', href: '/radio' },
  { icon: Tv, label: 'TV', href: '/tv' },
];

const dealItems = [
  { icon: TrendingUp, label: 'Special Deals', href: '/special-deals' },
  { icon: Package, label: 'Offers', href: '/offers' },
  { icon: Gift, label: 'Packages', href: '/packages' },
];

const pageItems = [
  { icon: Users, label: 'Contacts', href: '/contacts' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartCount } = useCartStore();

  const pathname = usePathname();

  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-background border-b z-50 flex items-center px-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="p-4 border-b">
              <Link href="/" className="flex items-center space-x-2" onClick={() => setOpen(false)}>
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-lg">C</span>
                </div>
                <span className="text-xl font-semibold">
                  <span className="text-foreground">Cine</span>
                  <span className="text-primary">Artery</span>
                </span>
              </Link>
              <p className="text-xs text-muted-foreground mt-1">Media Buying Dashboard</p>
            </div>
            <nav className="flex-1 px-2 py-4 space-y-6 overflow-y-auto">
              <div className="space-y-1">
                {mainNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.active && pathname === '/');

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-foreground hover:bg-muted'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Special Deals
                </h3>
                <div className="space-y-1">
                  {dealItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-foreground hover:bg-muted'
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Pages
                </h3>
                <div className="space-y-1">
                  {pageItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-foreground hover:bg-muted'
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
        
        <Link href="/" className="ml-4 flex items-center space-x-2">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold">C</span>
          </div>
          <span className="text-lg font-semibold">
            <span className="text-foreground">Cine</span>
            <span className="text-primary">Artery</span>
          </span>
        </Link>

        <div className="ml-auto">
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 hover:bg-accent rounded-lg transition-colors"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center justify-center">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
