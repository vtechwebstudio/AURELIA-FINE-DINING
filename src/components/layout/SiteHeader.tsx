'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { AureliaLogo } from '@/components/ui/AureliaLogo';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/menu', label: 'Menu' },
  { href: '/reservations', label: 'Reservations' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const solidHeader = !isHome || scrolled || mobileOpen;

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-luxury',
        solidHeader
          ? mobileOpen
            ? 'border-b border-white/10 bg-[#111111] py-4'
            : 'border-b border-white/10 bg-charcoal/95 py-4 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-charcoal/70 to-transparent py-6',
      )}
    >
      <div className="container-editorial flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="AURELIA Home"
          className="relative z-[70] transition-opacity hover:opacity-90"
        >
          <AureliaLogo theme="light" showSubtext />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative py-1 text-[0.72rem] font-medium uppercase tracking-[0.22em] transition-colors duration-200',
                  active ? 'text-gold' : 'text-cream/85 hover:text-white',
                )}
              >
                {link.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-gold"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/reservations"
            className="border border-gold/80 px-5 py-2.5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold transition-all duration-300 hover:bg-gold hover:text-charcoal"
          >
            Reserve a Table
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="relative z-[70] inline-flex h-11 w-11 items-center justify-center border border-white/15 text-cream transition-colors hover:border-gold hover:text-gold lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation overlay */}
      <div
        id="mobile-navigation"
        hidden={!mobileOpen}
        className={cn(
          'fixed inset-0 z-[60] flex flex-col justify-between border-t border-[#C9A45C]/45 bg-[#111111] px-8 pb-12 pt-28 shadow-2xl lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col divide-y divide-[#C9A45C]/25"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'block w-full py-5 font-serif text-3xl font-light tracking-wide transition-colors',
                  active ? 'text-[#C9A45C]' : 'text-white hover:text-[#C9A45C]',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-4">
          <Link
            href="/reservations"
            onClick={() => setMobileOpen(false)}
            className="btn-primary w-full"
          >
            Reserve a Table
          </Link>
          <p className="text-center text-[0.68rem] uppercase tracking-[0.2em] text-cream/50">
            Tuesday – Sunday · Fine Dining
          </p>
        </div>
      </div>
    </header>
  );
}
