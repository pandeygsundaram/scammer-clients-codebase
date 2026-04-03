'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export function RouteTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      pathname?.startsWith('/workspace') ||
      pathname?.startsWith('/script')
    ) {
      document.cookie = `last_visited_route=${encodeURIComponent(pathname)}; path=/; max-age=${60 * 60 * 24 * 30}`;
    }
  }, [pathname]);

  return null;
}
