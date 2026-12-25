'use client';

import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { contactSchema } from '@/lib/validation/contact';
import { cn, generateIdempotencyKey } from '@/lib/utils';

const INITIAL_CONTACT = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

export function ContactForm() {
  const [form, setForm] = useState(INITIAL_CONTACT);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentRef, setSentRef] = useState<{ referenceId: string; message: string } | null>(
    null,
  );

  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const inFlightRef = useRef(false);

  const handleChange = (field: keyof typeof INITIAL_CONTACT, value: string) => {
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

    const parsed = contactSchema.safeParse({
      ...form,
      idempotency_key: idempotencyKeyRef.current,
    });

    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      setFormError('Please review the highlighted fields before sending your message.');
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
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
          payload?.error || 'Unable to send your message right now. Please try again.',
        );
        return;
      }

      setSentRef({
        referenceId: payload.referenceId,
        message: payload.message,
      });
      setForm(INITIAL_CONTACT);
      idempotencyKeyRef.current = generateIdempotencyKey();
    } catch {
      setFormError(
        'A network error occurred while sending your message. Please check your connection and try again.',
      );
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  if (sentRef) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-gold/45 bg-white p-8 shadow-editorial sm:p-10"
      >
        <div className="flex items-center gap-3 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          <span className="text-[0.72rem] font-semibold uppercase tracking-[0.22em]">
            Inquiry Saved
          </span>
        </div>
        <h2 className="mt-4 font-serif text-4xl font-light text-charcoal">
          Thank You for Writing
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
          {sentRef.message} Reference:{' '}
          <span className="font-mono font-medium text-charcoal">
            #{sentRef.referenceId}
          </span>
        </p>
        <button
          type="button"
          onClick={() => setSentRef(null)}
          className="btn-outline-dark mt-8"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-charcoal/12 bg-white p-7 shadow-editorial sm:p-10"
      aria-label="Contact inquiry form"
    >
      <div className="mb-8 border-b border-charcoal/10 pb-6">
        <p className="eyebrow">Write to Concierge</p>
        <h2 className="mt-2 font-serif text-3xl font-light text-charcoal sm:text-4xl">
          Direct Inquiry
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-charcoal/65">
          For private salon buyouts, press requests, cellar inquiries, or dietary questions.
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

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => handleChange('website', e.target.value)}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label-editorial">
            Full Name *
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'err-contact-name' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.name && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.name && (
            <p id="err-contact-name" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="label-editorial">
            Email Address *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'err-contact-email' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.email && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.email && (
            <p id="err-contact-email" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-subject" className="label-editorial">
            Subject *
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            placeholder="e.g. Private Salon Inquiry for November"
            value={form.subject}
            onChange={(e) => handleChange('subject', e.target.value)}
            aria-invalid={Boolean(fieldErrors.subject)}
            aria-describedby={fieldErrors.subject ? 'err-contact-subject' : undefined}
            className={cn(
              'input-editorial',
              fieldErrors.subject && 'border-rose-700 focus:border-rose-700',
            )}
          />
          {fieldErrors.subject && (
            <p id="err-contact-subject" className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.subject}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="label-editorial">
            Message *
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            maxLength={3000}
            placeholder="Tell us how our team can assist you…"
            value={form.message}
            onChange={(e) => handleChange('message', e.target.value)}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? 'err-contact-message' : undefined}
            className={cn(
              'input-editorial resize-y',
              fieldErrors.message && 'border-rose-700 focus:border-rose-700',
            )}
          />
          <div className="mt-1.5 flex items-center justify-between text-[0.7rem] text-charcoal/55">
            <span>
              {fieldErrors.message ? (
                <span id="err-contact-message" className="text-rose-700">
                  {fieldErrors.message}
                </span>
              ) : (
                'Minimum 10 characters.'
              )}
            </span>
            <span>{form.message.length}/3000</span>
          </div>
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
            Sending Message…
          </>
        ) : (
          'Send Message'
        )}
      </button>
    </form>
  );
}
