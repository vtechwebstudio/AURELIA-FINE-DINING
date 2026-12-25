import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Wine, Sparkles, UtensilsCrossed } from 'lucide-react';
import { GalleryLightbox } from '@/components/home/GalleryLightbox';
import { Reveal } from '@/components/ui/Reveal';
import {
  GALLERY_IMAGES,
  MENU_ITEMS,
  RESTAURANT_INFO,
  TESTIMONIALS,
} from '@/lib/data/restaurant';
import { formatCurrency } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'AURELIA — Fine Dining & Seasonal Gastronomy',
  description:
    'Welcome to AURELIA. Experience seasonal European gastronomy, cellar-curated pairings, and warm candlelit hospitality.',
};

export default function HomePage() {
  const signatureDishes = MENU_ITEMS.filter((item) => item.featured).slice(0, 4);

  return (
    <>
      {/* 1. Full-screen Editorial Hero */}
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-charcoal text-cream">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src="/images/hero-dining.jpg"
            alt="AURELIA main dining room lit by brass sconces and tapered candles at dusk"
            fill
            priority
            sizes="100vw"
            className="hero-slow-zoom object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/45 to-charcoal/85"
            aria-hidden="true"
          />
        </div>

        <div className="container-editorial relative z-10 flex flex-col items-center pb-16 pt-28 text-center">
          <p className="eyebrow-light mb-6">Seasonal Fine Dining</p>
          <h1 className="max-w-4xl font-serif text-5xl font-light leading-[1.06] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            Quiet Luxury, Crafted for the{' '}
            <em className="font-normal italic text-gold-light">Unforgettable</em> Table
          </h1>
          <p className="mt-7 max-w-xl text-sm leading-relaxed text-cream/85 sm:text-base">
            An intimate candlelit sanctuary celebrating peak-season ingredients, classical
            French precision, and unhurried evening hospitality.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/menu" className="btn-primary">
              Explore Menu
            </Link>
            <Link href="/reservations" className="btn-outline-light">
              Reserve a Table
            </Link>
          </div>
        </div>

        <div
          className="absolute inset-x-0 bottom-8 z-10 hidden justify-center sm:flex"
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-2 text-[0.62rem] uppercase tracking-[0.3em] text-cream/60">
            <span>Scroll to discover</span>
            <span className="h-8 w-px bg-gradient-to-b from-gold to-transparent" />
          </div>
        </div>
      </section>

      {/* 2. Restaurant Introduction */}
      <section className="bg-cream py-24 lg:py-32">
        <div className="container-editorial">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">Our Philosophy</p>
              <h2 className="mt-4 font-serif text-4xl font-light leading-[1.12] text-charcoal sm:text-5xl">
                Where Seasonal Provenance Meets Architectural Calm
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-charcoal/75 sm:text-base">
                Conceived as a refuge from hurried dining, AURELIA welcomes just thirty-six
                guests each evening beneath charcoal plaster walls and warm brass light. Every
                course honors growers, coastal fishermen, and heritage producers at their brief
                seasonal peak.
              </p>
              <blockquote className="mt-8 border-l-2 border-gold pl-5 font-serif text-xl italic leading-snug text-charcoal/85">
                “True hospitality is measured not by spectacle, but by how effortlessly an
                evening lingers in memory.”
              </blockquote>
              <Link
                href="/about"
                className="group mt-9 inline-flex items-center gap-3 border-b border-charcoal/40 pb-1.5 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-gold hover:text-gold-dark"
              >
                Read Our Story
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>

            <Reveal delayMs={120} className="lg:col-span-7">
              <div className="relative">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal shadow-editorial">
                  <Image
                    src="/images/about-interior.jpg"
                    alt="Warm candlelit fine dining interior at AURELIA"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 hidden border border-gold/40 bg-charcoal px-7 py-5 text-cream shadow-editorial sm:block">
                  <p className="font-serif text-3xl font-light text-gold">36 Seats</p>
                  <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.24em] text-cream/70">
                    One Unhurried Seating
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Signature Dishes */}
      <section className="border-y border-charcoal/10 bg-white py-24 lg:py-32">
        <div className="container-editorial">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Signature Plates</p>
              <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
                Defined by the Season
              </h2>
            </div>
            <Link
              href="/menu"
              className="group inline-flex items-center gap-2.5 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:text-gold-dark"
            >
              View Full Menu
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {signatureDishes.map((dish, idx) => (
              <Reveal key={dish.id} delayMs={idx * 80}>
                <article className="group flex h-full flex-col">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
                    <Image
                      src={dish.image}
                      alt={dish.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-5 flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-2xl font-normal leading-tight text-charcoal">
                        {dish.name}
                      </h3>
                      <span className="shrink-0 font-serif text-lg text-gold-dark">
                        {formatCurrency(dish.price)}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-charcoal/70">
                      {dish.description}
                    </p>
                    <span className="mt-auto pt-4 text-[0.65rem] uppercase tracking-[0.2em] text-charcoal/45">
                      {dish.category} · Sample Price
                    </span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Special Dining Experience */}
      <section className="bg-charcoal py-24 text-cream lg:py-32">
        <div className="container-editorial">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
            <Reveal className="order-2 lg:order-1 lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-gold/25">
                <Image
                  src="/images/experience-wine.jpg"
                  alt="White-gloved sommelier pouring golden vintage Champagne at candlelight"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <Reveal delayMs={100} className="order-1 lg:order-2 lg:col-span-6">
              <p className="eyebrow-light">The Evening Experience</p>
              <h2 className="mt-4 font-serif text-4xl font-light leading-tight text-white sm:text-5xl">
                Cellar Pairings &amp; The Private Salon
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-cream/75 sm:text-base">
                Beyond our main dining room, guests may reserve the candlelit Chef’s Tasting
                progression or our intimate fourteen-seat Private Salon—complete with bespoke
                floral styling and sommelier-guided vintages drawn from our subterranean vault.
              </p>

              <div className="mt-10 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3">
                <div>
                  <Wine className="h-5 w-5 text-gold" aria-hidden="true" />
                  <h3 className="mt-3 font-serif text-xl text-white">420+ Labels</h3>
                  <p className="mt-1 text-xs leading-relaxed text-cream/65">
                    Grower Champagne &amp; rare Burgundy vintages.
                  </p>
                </div>
                <div>
                  <UtensilsCrossed className="h-5 w-5 text-gold" aria-hidden="true" />
                  <h3 className="mt-3 font-serif text-xl text-white">7 Courses</h3>
                  <p className="mt-1 text-xs leading-relaxed text-cream/65">
                    Seasonal tasting menu shaped each week.
                  </p>
                </div>
                <div>
                  <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
                  <h3 className="mt-3 font-serif text-xl text-white">Private Salon</h3>
                  <p className="mt-1 text-xs leading-relaxed text-cream/65">
                    Tailored menus for milestones &amp; gatherings.
                  </p>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/reservations" className="btn-primary">
                  Request a Table
                </Link>
                <Link href="/contact" className="btn-outline-light">
                  Private Events
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. Editorial Food Photography Gallery */}
      <section className="bg-cream py-24 lg:py-32">
        <div className="container-editorial">
          <div className="mb-12 text-center">
            <p className="eyebrow justify-center">Inside Aurelia</p>
            <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
              Atmosphere &amp; Craft
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-charcoal/70">
              Select any frame to view the full editorial photograph.
            </p>
          </div>

          <GalleryLightbox images={GALLERY_IMAGES} />
        </div>
      </section>

      {/* 6. Testimonials (clearly identified fictional sample content) */}
      <section className="border-t border-charcoal/10 bg-cream-light py-24 lg:py-28">
        <div className="container-editorial">
          <div className="mb-14 text-center">
            <p className="eyebrow justify-center">Guest Reflections</p>
            <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
              Words From the Table
            </h2>
            <p className="mt-3 inline-block border border-gold/40 bg-gold/10 px-3.5 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-gold-dark">
              Fictional Sample Testimonials — Portfolio Showcase
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.id} delayMs={idx * 90}>
                <figure className="flex h-full flex-col border border-charcoal/10 bg-white p-8">
                  <span className="font-serif text-5xl leading-none text-gold/70" aria-hidden="true">
                    “
                  </span>
                  <blockquote className="mt-2 flex-1 font-serif text-xl italic leading-relaxed text-charcoal/85">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-7 border-t border-charcoal/10 pt-5">
                    <p className="text-sm font-medium text-charcoal">{item.author}</p>
                    <p className="mt-0.5 text-[0.7rem] uppercase tracking-[0.18em] text-charcoal/55">
                      {item.origin} · {item.occasion}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Opening Hours & Reservation Invitation */}
      <section className="relative overflow-hidden bg-charcoal py-20 text-cream lg:py-24">
        <div className="container-editorial">
          <div className="grid gap-12 border border-gold/25 bg-charcoal-soft/80 p-8 sm:p-12 lg:grid-cols-12 lg:items-center lg:p-16">
            <div className="lg:col-span-6">
              <p className="eyebrow-light">Hours &amp; Reservations</p>
              <h2 className="mt-3 font-serif text-4xl font-light text-white sm:text-5xl">
                We Look Forward to Welcoming You
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/70">
                Reservation requests are held in <strong className="text-cream">Pending</strong>{' '}
                status until confirmed by our concierge team. {RESTAURANT_INFO.dressCode}.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/reservations" className="btn-primary">
                  Reserve a Table
                </Link>
                <Link href="/contact" className="btn-outline-light">
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-gold">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span className="text-[0.7rem] uppercase tracking-[0.22em]">
                  Service Schedule
                </span>
              </div>
              <dl className="mt-5 divide-y divide-white/10">
                {RESTAURANT_INFO.hours.map((entry) => (
                  <div
                    key={entry.days}
                    className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center"
                  >
                    <dt className="font-serif text-xl text-white">{entry.days}</dt>
                    <dd className="text-xs uppercase tracking-[0.14em] text-cream/70">
                      {entry.time}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
