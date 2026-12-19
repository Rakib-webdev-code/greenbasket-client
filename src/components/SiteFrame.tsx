'use client';

import { usePathname } from 'next/navigation';
import { Footer, Navbar } from '@/components/SiteShell';

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith('/dashboard')) return children;
  return <><Navbar />{children}<Footer /></>;
}
