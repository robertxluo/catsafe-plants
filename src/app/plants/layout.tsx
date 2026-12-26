'use client';

import { useLayoutEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function PlantsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Reset before either loading screen paints. The directory restores its own position.
  useLayoutEffect(() => {
    if (pathname.startsWith('/plants/')) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return children;
}
