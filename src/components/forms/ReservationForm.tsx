'use client';

import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  Loader2,
} from 'lucide-react';
import {
  ALLOWED_TIME_SLOTS,
  getTodayIsoDate,
  reservationSchema,
} from '@/lib/validation/reservation';
import {
  cn,
  formatDateDisplay,
  formatTimeDisplay,
  generateIdempotencyKey,
} from '@/lib/utils';

interface ReservationReceipt {
  referenceId: string;
  status: 'pending';
  booking_date: string;
  booking_time: string;
  guests: number;
  message: string;
}

const INITIAL_FORM = {
  customer_name: '',
  email: '',
  phone: '',
  booking_date: '',
  booking_time: '19:30',
  guests: '2',
  special_requests: '',
  website: '',
};

export function ReservationForm() {
  const minDate = useMemo(() => getTodayIsoDate(), []);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReservationReceipt | null>(null);

  // Prevents accidental double-submit using a per-intent idempotency key
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const inFlightRef = useRef(false);

  const handleChange = (
    field: keyof typeof INITIAL_FORM,
    value: string,
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    idempotencyKeyRef.current = generateIdempotencyKey();
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    setFormError(null);
    setFieldErrors({});

    const parsed = reservationSchema.safeParse({
      ...form,
      guests: Number(form.guests),
      idempotency_key: idempotencyKeyRef.current,
    });

    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      setFormError('Please review the highlighted fields before submitting.');
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const payload = await response.json();

      if (!response.ok) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setFormError(
          payload?.error || 'Unable to submit your reservation request. Please try again.',
        );
        return;
      }

      setReceipt(payload as ReservationReceipt);
      setForm(INITIAL_FORM);
      idempotencyKeyRef.current = generateIdempotencyKey();
    } catch {
      setFormError(
        'A network error occurred while saving your request. Please check your connection and try again.',
      );
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-gold/45 bg-white p-8 shadow-editorial sm:p-10"
      >
        <div className="flex items-center gap-3 text-amber-800">
          <Clock className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span className="text-[0.72rem] font-semibold uppercase tracking-[0.22em]">
            Status: Pending Approval
          </span>
        </div>

        <h2 className="mt-4 font-serif text-4xl font-light text-charcoal">
          Reservation Request Received
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
          {receipt.message} Please note this request is{' '}
          <strong className="font-semibold text-charcoal">not yet confirmed</strong> until
          an authorized member of the AURELIA team reviews seating availability.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-charcoal/10 py-6 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-[0.66rem] uppercase tracking-[0.18em] text-charcoal/55">
              Reference
            </dt>
            <dd className="mt-1 font-mono font-medium text-charcoal">
              #{receipt.referenceId}
            </dd>
          </div>
          <div>
            <dt className="text-[0.66rem] uppercase tracking-[0.18em] text-charcoal/55">
              Date
            </dt>
            <dd className="mt-1 text-charcoal">
              {formatDateDisplay(receipt.booking_date)}
            </dd>
          </div>
          <div>
            <dt className="text-[0.66rem] uppercase tracking-[0.18em] text-charcoal/55">
              Time
            </dt>
            <dd className="mt-1 text-charcoal">
              {formatTimeDisplay(receipt.booking_time)}
            </dd>
          </div>
          <div>
            <dt className="text-[0.66rem] uppercase tracking-[0.18em] text-charcoal/55">
              Party
            </dt>
            <dd className="mt-1 text-charcoal">
              {receipt.guests} {receipt.guests === 1 ? 'Guest' : 'Guests'}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex items-center gap-2 text-xs text-charcoal/65">
          <CheckCircle2 className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          <span>Saved securely with Pending status.</span>
        </div>

        <button
          type="button"
          onClick={() => setReceipt(null)}
          className="btn-outline-dark mt-8"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-charcoal/12 bg-white p-7 shadow-editorial sm:p-10"
      aria-label="Table reservation request form"
    >
      <div className="mb-8 border-b border-charcoal/10 pb-6">
        <p className="eyebrow">Request a Table</p>
        <h2 className="mt-2 font-serif text-3xl font-light text-charcoal sm:text-4xl">
          Evening &amp; Weekend Reservations
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-charcoal/65">
          All new requests are recorded with <strong className="font-medium text-charcoal">Pending</strong> status and reviewed individually by our dining room team.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 border border-rose-700/30 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {/* Honeypot anti-spam field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="res-website">Website</label>
        <input
          id="res-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => handleChange('website', e.target.value)}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="customer_name" className="label-editorial">
            Full Name *
          </label>
          <input
            id="customer_name"
            name="customer_name"
            type="text"
            required
            autoComplete="name"
            placeholder="e.g. Sophia Laurent"
            value={form.customer_name}
            onChange={(e) => handleChange('customer_name', e.target.value)}
            aria-invalid={Boolean(fieldErrors.customer_name)}
            aria-describedby={fieldErrors.customer_name ? 'err-customer_name' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.customer_name && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.customer_name && (
            <p id="err-customer_name" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.customer_name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="res-email" className="label-editorial">
            Email Address *
          </label>
          <input
            id="res-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'err-res-email' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.email && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.email && (
            <p id="err-res-email" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="label-editorial">
            Phone Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+44 20 7946 0958"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.phone && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.phone && (
            <p id="err-phone" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking_date" className="label-editorial">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              Date *
            </span>
          </label>
          <input
            id="booking_date"
            name="booking_date"
            type="date"
            required
            min={minDate}
            value={form.booking_date}
            onChange={(e) => handleChange('booking_date', e.target.value)}
            aria-invalid={Boolean(fieldErrors.booking_date)}
            aria-describedby={fieldErrors.booking_date ? 'err-booking_date' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.booking_date && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.booking_date && (
            <p id="err-booking_date" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.booking_date}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking_time" className="label-editorial">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              Preferred Time *
            </span>
          </label>
          <select
            id="booking_time"
            name="booking_time"
            required
            value={form.booking_time}
            onChange={(e) => handleChange('booking_time', e.target.value)}
            aria-invalid={Boolean(fieldErrors.booking_time)}
            aria-describedby={fieldErrors.booking_time ? 'err-booking_time' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.booking_time && 'border-rose-700 focus:border-rose-700',
            )}
          >
            <optgroup label="Lunch Service">
              {ALLOWED_TIME_SLOTS.slice(0, 5).map((slot) => (
                <option key={slot} value={slot}>
                  {formatTimeDisplay(slot)}
                </option>
              ))}
            </optgroup>
            <optgroup label="Dinner Service">
              {ALLOWED_TIME_SLOTS.slice(5).map((slot) => (
                <option key={slot} value={slot}>
                  {formatTimeDisplay(slot)}
                </option>
              ))}
            </optgroup>
          </select>
          {fieldErrors.booking_time && (
            <p id="err-booking_time" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.booking_time}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="guests" className="label-editorial">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              Number of Guests (1–12) *
            </span>
          </label>
          <select
            id="guests"
            name="guests"
            required
            value={form.guests}
            onChange={(e) => handleChange('guests', e.target.value)}
            aria-invalid={Boolean(fieldErrors.guests)}
            aria-describedby={fieldErrors.guests ? 'err-guests' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.guests && 'border-rose-700 focus:border-rose-700',
            )}
          >
            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((count) => (
              <option key={count} value={String(count)}>
                {count} {count === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
          {fieldErrors.guests && (
            <p id="err-guests" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.guests}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="special_requests" className="label-editorial">
            Special Requests (Optional)
          </label>
          <textarea
            id="special_requests"
            name="special_requests"
            rows={4}
            maxLength={1000}
            placeholder="Allergies, dietary notes, celebrations, or seating preferences…"
            value={form.special_requests}
            onChange={(e) => handleChange('special_requests', e.target.value)}
            aria-invalid={Boolean(fieldErrors.special_requests)}
            aria-describedby="special-requests-hint"
            className={cn(
              'input-editorial resize-y',
              fieldErrors.special_requests && 'border-rose-700 focus:border-rose-700',
            )}
          />
          <div className="mt-1.5 flex items-center justify-between text-[0.7rem] text-charcoal/55">
            <span id="special-requests-hint">
              Our kitchen accommodates allergies with advance notice.
            </span>
            <span>{form.special_requests.length}/1000</span>
          </div>
          {fieldErrors.special_requests && (
            <p className="mt-1 text-xs text-rose-700">{fieldErrors.special_requests}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-dark mt-8 w-full py-4"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting Request…
          </>
        ) : (
          'Submit Reservation Request'
        )}
      </button>
    </form>
  );
}
