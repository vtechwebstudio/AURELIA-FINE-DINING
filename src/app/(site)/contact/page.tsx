import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/forms/ContactForm';
import { RESTAURANT_INFO } from '@/lib/data/restaurant';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact AURELIA’s concierge team for private dining, press, and inquiries. Address and details shown are clearly marked fictional placeholders.',
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-charcoal pb-20 pt-36 text-cream sm:pt-44">
        <div className="container-editorial text-center">
          <p className="eyebrow-light justify-center">Concierge &amp; Location</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-serif text-5xl font-light leading-[1.08] text-white sm:text-6xl lg:text-7xl">
            Get in <em className="italic text-gold-light">Touch</em>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-cream/75 sm:text-base">
            Whether arranging a private celebration or asking about seasonal allergies, our
            concierge team responds personally to every note.
          </p>
        </div>
      </section>

      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            {/* Details column */}
            <div className="space-y-8 lg:col-span-5">
              <div className="border border-gold/40 bg-gold/10 px-5 py-3.5 text-xs leading-relaxed text-charcoal/85">
                <strong className="font-semibold uppercase tracking-[0.14em] text-gold-dark">
                  Demo Notice:
                </strong>{' '}
                The address, telephone number, email addresses, and map below are fictional
                placeholder details created for portfolio demonstration.
              </div>

              <div className="space-y-7 border border-charcoal/12 bg-white p-7 sm:p-8">
                <div className="flex items-start gap-4">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
                  <div>
                    <h2 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em] text-charcoal/60">
                      Address (Fictional Demo)
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal">
                      {RESTAURANT_INFO.addressLine1}
                      <br />
                      {RESTAURANT_INFO.addressLine2}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="mt-1 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
                  <div>
                    <h2 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em] text-charcoal/60">
                      Telephone (Placeholder)
                    </h2>
                    <p className="mt-1.5 text-sm text-charcoal">
                      <a
                        href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, '')}`}
                        className="transition-colors hover:text-gold-dark"
                      >
                        {RESTAURANT_INFO.phone}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail className="mt-1 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
                  <div>
                    <h2 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em] text-charcoal/60">
                      Email (Placeholder)
                    </h2>
                    <p className="mt-1.5 text-sm text-charcoal">
                      <a
                        href={`mailto:${RESTAURANT_INFO.email}`}
                        className="transition-colors hover:text-gold-dark"
                      >
                        {RESTAURANT_INFO.email}
                      </a>
                    </p>
                    <p className="mt-1 text-xs text-charcoal/65">
                      Private Events: {RESTAURANT_INFO.eventsEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-t border-charcoal/10 pt-6">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
                  <div className="w-full">
                    <h2 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em] text-charcoal/60">
                      Opening Hours
                    </h2>
                    <dl className="mt-3 space-y-2.5 text-sm">
                      {RESTAURANT_INFO.hours.map((entry) => (
                        <div key={entry.days} className="flex flex-col gap-0.5">
                          <dt className="font-medium text-charcoal">{entry.days}</dt>
                          <dd className="text-xs text-charcoal/65">{entry.time}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>

          {/* Editorial Demo Location Map */}
          <div className="mt-20">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Demo Location Map</p>
                <h2 className="mt-2 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                  Quartier Lumière (Fictional Demo Pin)
                </h2>
              </div>
              <p className="text-xs text-charcoal/60">{RESTAURANT_INFO.coordinatesLabel}</p>
            </div>

            <div
              role="img"
              aria-label="Stylized demonstration street map marking the fictional AURELIA restaurant address"
              className="relative overflow-hidden border border-gold/35 bg-charcoal p-8 sm:p-12"
            >
              {/* Subtle architectural street grid SVG */}
              <svg
                viewBox="0 0 1200 380"
                className="h-64 w-full opacity-90 sm:h-80"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="1200" height="380" fill="#171717" />
                {/* Water curve */}
                <path
                  d="M-20 320 C 260 280, 480 355, 760 295 S 1060 250, 1220 290 L 1220 390 L -20 390 Z"
                  fill="#212121"
                  stroke="#C6A15B"
                  strokeOpacity="0.22"
                  strokeWidth="1.5"
                />
                {/* Minor street grid */}
                <g stroke="#F5F0E8" strokeOpacity="0.08" strokeWidth="1">
                  <line x1="0" y1="70" x2="1200" y2="70" />
                  <line x1="0" y1="145" x2="1200" y2="145" />
                  <line x1="0" y1="220" x2="1200" y2="220" />
                  <line x1="160" y1="0" x2="160" y2="380" />
                  <line x1="340" y1="0" x2="340" y2="380" />
                  <line x1="520" y1="0" x2="520" y2="380" />
                  <line x1="700" y1="0" x2="700" y2="380" />
                  <line x1="880" y1="0" x2="880" y2="380" />
                  <line x1="1060" y1="0" x2="1060" y2="380" />
                </g>
                {/* Main boulevards */}
                <g stroke="#C6A15B" strokeOpacity="0.32" strokeWidth="2.5">
                  <line x1="0" y1="175" x2="1200" y2="132" />
                  <line x1="600" y1="0" x2="560" y2="320" />
                  <path d="M220 0 Q 440 165, 920 265" fill="none" strokeOpacity="0.22" />
                </g>
                {/* Concentric pin aura */}
                <circle cx="582" cy="154" r="56" fill="#C6A15B" fillOpacity="0.08" />
                <circle
                  cx="582"
                  cy="154"
                  r="34"
                  fill="none"
                  stroke="#C6A15B"
                  strokeOpacity="0.45"
                  strokeDasharray="4 4"
                />
                <circle cx="582" cy="154" r="10" fill="#C6A15B" />
                <circle cx="582" cy="154" r="4" fill="#171717" />
              </svg>

              {/* Label overlay */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
                <div className="mt-28 border border-gold/55 bg-charcoal/95 px-6 py-3.5 text-center shadow-editorial backdrop-blur-sm">
                  <p className="font-serif text-xl tracking-[0.18em] text-gold">AURELIA</p>
                  <p className="mt-1 text-[0.66rem] uppercase tracking-[0.2em] text-cream/80">
                    Demo Location · Fictional Placeholder Address
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
