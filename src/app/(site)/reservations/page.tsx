import type { Metadata } from 'next';
import { Clock, Info, ShieldCheck } from 'lucide-react';
import { ReservationForm } from '@/components/forms/ReservationForm';
import { RESTAURANT_INFO } from '@/lib/data/restaurant';

export const metadata: Metadata = {
  title: 'Reservations',
  description:
    'Request a table at AURELIA. All new requests enter Pending status until confirmed by our authorized dining room team.',
};

export default function ReservationsPage() {
  return (
    <>
      <section className="bg-charcoal pb-20 pt-36 text-cream sm:pt-44">
        <div className="container-editorial text-center">
          <p className="eyebrow-light justify-center">Table Requests</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-serif text-5xl font-light leading-[1.08] text-white sm:text-6xl lg:text-7xl">
            Reserve Your <em className="italic text-gold-light">Evening</em>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-cream/75 sm:text-base">
            Share your preferred date, seating time, and party size below. Every submission is
            recorded in <strong className="font-medium text-gold-light">Pending</strong> status
            until confirmed by our team.
          </p>
        </div>
      </section>

      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            {/* Guidelines column */}
            <aside className="space-y-8 lg:col-span-5">
              <div className="border border-charcoal/12 bg-white p-7 sm:p-8">
                <div className="flex items-center gap-2.5 text-gold-dark">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em]">
                    Service Hours
                  </h2>
                </div>
                <dl className="mt-5 divide-y divide-charcoal/10 text-sm">
                  {RESTAURANT_INFO.hours.map((entry) => (
                    <div key={entry.days} className="py-3.5">
                      <dt className="font-medium text-charcoal">{entry.days}</dt>
                      <dd className="mt-0.5 text-xs text-charcoal/65">{entry.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="border border-gold/30 bg-charcoal p-7 text-cream sm:p-8">
                <div className="flex items-center gap-2.5 text-gold">
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em]">
                    Before You Request
                  </h2>
                </div>
                <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-cream/75">
                  <li>
                    <strong className="text-cream">Pending Approval:</strong> Requests are never
                    automatically confirmed. Our team confirms tables after checking floor
                    availability.
                  </li>
                  <li>
                    <strong className="text-cream">Dress Code:</strong>{' '}
                    {RESTAURANT_INFO.dressCode}.
                  </li>
                  <li>
                    <strong className="text-cream">Larger Parties:</strong>{' '}
                    {RESTAURANT_INFO.seatingNote}
                  </li>
                </ul>
              </div>

              <div className="flex items-start gap-3 border border-charcoal/10 bg-cream-light p-5 text-xs leading-relaxed text-charcoal/70">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                  aria-hidden="true"
                />
                <p>
                  Your contact information is stored privately with Row Level Security and is
                  accessible strictly to authorized AURELIA administrators.
                </p>
              </div>
            </aside>

            {/* Reservation Form */}
            <div className="lg:col-span-7">
              <ReservationForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
