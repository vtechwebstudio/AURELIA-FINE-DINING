import Link from 'next/link';
import { AureliaLogo } from '@/components/ui/AureliaLogo';
import { RESTAURANT_INFO } from '@/lib/data/restaurant';

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/25 bg-charcoal text-cream">
      <div className="container-editorial py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <AureliaLogo theme="light" showSubtext />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/70">
              An intimate fine dining sanctuary devoted to seasonal European gastronomy,
              cellar-curated pairings, and unhurried candlelit hospitality.
            </p>
            <p className="mt-5 text-[0.68rem] uppercase tracking-[0.18em] text-gold/80">
              Portfolio &amp; Demo Showcase · Fictional Details
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold">
              Explore
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-cream/75">
              <li>
                <Link href="/" className="transition-colors hover:text-gold-light">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-gold-light">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/menu" className="transition-colors hover:text-gold-light">
                  Seasonal Menu
                </Link>
              </li>
              <li>
                <Link href="/reservations" className="transition-colors hover:text-gold-light">
                  Reservations
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-gold-light">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div className="lg:col-span-3">
            <h2 className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold">
              Opening Hours
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-cream/75">
              {RESTAURANT_INFO.hours.map((entry) => (
                <li key={entry.days} className="leading-snug">
                  <span className="block text-cream">{entry.days}</span>
                  <span className="text-xs text-cream/60">{entry.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h2 className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold">
              Concierge (Demo)
            </h2>
            <address className="mt-5 space-y-3 text-sm not-italic leading-relaxed text-cream/75">
              <p>
                {RESTAURANT_INFO.addressLine1}
                <br />
                {RESTAURANT_INFO.addressLine2}
              </p>
              <p>
                <a
                  href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, '')}`}
                  className="transition-colors hover:text-gold-light"
                >
                  {RESTAURANT_INFO.phone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${RESTAURANT_INFO.email}`}
                  className="transition-colors hover:text-gold-light"
                >
                  {RESTAURANT_INFO.email}
                </a>
              </p>
            </address>
            <Link
              href="/reservations"
              className="mt-6 inline-block border-b border-gold pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-gold transition-colors hover:text-gold-light"
            >
              Request a Table
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-cream/55 sm:flex-row">
          <p>© {currentYear} AURELIA Fine Dining. All contact details are fictional sample data.</p>
          <div className="flex items-center gap-6">
            <Link href="/admin/login" className="transition-colors hover:text-gold">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
