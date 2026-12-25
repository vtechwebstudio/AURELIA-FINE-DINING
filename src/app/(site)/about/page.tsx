import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/ui/Reveal';
import {
  CHEF_PROFILE,
  DINING_ACTS,
  RESTAURANT_VALUES,
} from '@/lib/data/restaurant';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Discover the story, culinary philosophy, executive chef, dining room architecture, and values behind AURELIA.',
};

export default function AboutPage() {
  return (
    <>
      {/* Editorial Hero */}
      <section className="bg-charcoal pb-20 pt-36 text-cream sm:pt-44">
        <div className="container-editorial text-center">
          <p className="eyebrow-light justify-center">Our Heritage</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-serif text-5xl font-light leading-[1.08] text-white sm:text-6xl lg:text-7xl">
            Crafted Slowly, Shared <em className="italic text-gold-light">Intimately</em>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-cream/75 sm:text-base">
            AURELIA was founded on a simple conviction: the finest evenings are built from quiet
            rooms, extraordinary ingredients, and unhurried human warmth.
          </p>
        </div>
      </section>

      {/* Story & Philosophy */}
      <section className="bg-cream py-24 lg:py-32">
        <div className="container-editorial">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
            <Reveal className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal shadow-editorial">
                <Image
                  src="/images/hero-dining.jpg"
                  alt="Candlelit tables inside AURELIA main dining room"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-6">
              <p className="eyebrow">The Story</p>
              <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
                A Sanctuary for Seasonal Gastronomy
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-charcoal/75 sm:text-base">
                Opened as an independent dining house, AURELIA pairs the architectural restraint
                of contemporary interiors with the timeless generosity of classical European
                service. Rather than chasing spectacle, our kitchen listens carefully to each
                micro-season—from late-spring line-caught turbot to winter black truffle.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/75 sm:text-base">
                Every material in the room was chosen to soften time: hand-troweled charcoal
                lime plaster, aged brass sconces, crisp Belgian linen, and bespoke stoneware
                thrown exclusively for our table.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Chef Introduction */}
      <section className="border-y border-charcoal/10 bg-white py-24 lg:py-32">
        <div className="container-editorial">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
            <Reveal className="order-2 lg:order-1 lg:col-span-6">
              <p className="eyebrow">Culinary Leadership</p>
              <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
                {CHEF_PROFILE.name}
              </h2>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-gold-dark">
                {CHEF_PROFILE.title}
              </p>

              <blockquote className="mt-8 border-l-2 border-gold pl-5 font-serif text-2xl italic leading-snug text-charcoal">
                “{CHEF_PROFILE.quote}”
              </blockquote>

              <div className="mt-7 space-y-4 text-sm leading-relaxed text-charcoal/75 sm:text-base">
                {CHEF_PROFILE.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            <Reveal delayMs={100} className="order-1 lg:order-2 lg:col-span-6">
              <div className="relative mx-auto aspect-[3/4] max-w-md overflow-hidden bg-charcoal shadow-editorial lg:max-w-none">
                <Image
                  src={CHEF_PROFILE.image}
                  alt="Chef Laurent Moreau garnishing a plated dish in the AURELIA kitchen"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-top"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Three Acts of the Evening */}
      <section className="bg-charcoal py-24 text-cream lg:py-32">
        <div className="container-editorial">
          <div className="mb-16 max-w-2xl">
            <p className="eyebrow-light">The Dining Experience</p>
            <h2 className="mt-3 font-serif text-4xl font-light text-white sm:text-5xl">
              An Evening in Three Acts
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {DINING_ACTS.map((item, idx) => (
              <Reveal key={item.act} delayMs={idx * 90}>
                <div className="flex h-full flex-col border border-white/15 bg-charcoal-soft p-8 transition-colors duration-300 hover:border-gold/50">
                  <span className="font-serif text-5xl font-light text-gold">
                    {item.act}
                  </span>
                  <h3 className="mt-6 font-serif text-3xl font-light text-white">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-cream/70">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interior Photography */}
      <section className="bg-cream py-24 lg:py-32">
        <div className="container-editorial">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Architecture &amp; Light</p>
              <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
                The Rooms
              </h2>
            </div>
            <p className="max-w-md text-sm text-charcoal/70">
              Intimate proportions, acoustic serenity, and tailored candlelight designed so every
              conversation stays effortlessly yours.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="group relative aspect-[4/3] overflow-hidden bg-charcoal">
              <Image
                src="/images/about-interior.jpg"
                alt="AURELIA dining room with warm amber lighting and refined seating"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/85 to-transparent p-6 text-cream">
                <p className="font-serif text-2xl">The Evening Salon</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-gold-light">
                  Warm Timber &amp; Linen
                </p>
              </div>
            </div>

            <div className="group relative aspect-[4/3] overflow-hidden bg-charcoal">
              <Image
                src="/images/experience-wine.jpg"
                alt="Sommelier pouring vintage champagne at a candlelit table"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/85 to-transparent p-6 text-cream">
                <p className="font-serif text-2xl">Cellar &amp; Tasting Vault</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-gold-light">
                  420+ Curated Labels
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-t border-charcoal/10 bg-white py-24 lg:py-32">
        <div className="container-editorial">
          <div className="mb-14 text-center">
            <p className="eyebrow justify-center">What Guides Us</p>
            <h2 className="mt-3 font-serif text-4xl font-light text-charcoal sm:text-5xl">
              Four Pillars of Aurelia
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {RESTAURANT_VALUES.map((value, idx) => (
              <Reveal key={value.number} delayMs={idx * 70}>
                <div className="h-full border-t-2 border-gold/60 pt-6">
                  <span className="font-serif text-3xl text-gold-dark">{value.number}</span>
                  <h3 className="mt-3 font-serif text-2xl text-charcoal">{value.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
                    {value.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-20 text-center">
            <Link href="/reservations" className="btn-dark">
              Reserve Your Evening
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
