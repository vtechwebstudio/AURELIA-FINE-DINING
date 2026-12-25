import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { createPublicSupabaseClient } from '@/lib/supabase/public';
import { reservationSchema } from '@/lib/validation/reservation';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`reservation:${clientIp}`, 10, 10 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many reservation attempts. Please wait a few minutes before trying again.',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 },
    );
  }

  const parsed = reservationSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error: 'Please review the highlighted fields and try again.',
        fieldErrors,
      },
      { status: 400 },
    );
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          'Online reservation storage is not configured yet. Please configure Supabase environment variables to accept live bookings.',
        code: 'SUPABASE_NOT_CONFIGURED',
      },
      { status: 503 },
    );
  }

  const {
    customer_name,
    email,
    phone,
    booking_date,
    booking_time,
    guests,
    special_requests,
    idempotency_key,
  } = parsed.data;

  // Generate UUID server-side so we never need SELECT privilege on public INSERTs
  const reservationId = randomUUID();

  // Status is strictly forced to 'pending' server-side regardless of client input
  const { error } = await supabase.from('reservations').insert({
    id: reservationId,
    customer_name,
    email,
    phone,
    booking_date,
    booking_time: `${booking_time}:00`,
    guests,
    special_requests: special_requests ?? '',
    status: 'pending',
    idempotency_key: idempotency_key ?? null,
  });

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        {
          error:
            'A pending or confirmed reservation request already exists for this email, date, and time. Please contact our concierge if you wish to amend it.',
          code: 'DUPLICATE_RESERVATION',
        },
        { status: 409 },
      );
    }

    if (error.code === 'PGRST205' || error.code === '42P01') {
      return NextResponse.json(
        {
          error:
            'The reservations database table has not been created yet. Run supabase/migrations/001_initial_schema.sql in your Supabase SQL Editor.',
          code: 'SUPABASE_SCHEMA_MISSING',
        },
        { status: 503 },
      );
    }

    if (error.code === '22007' || error.code === '23514') {
      return NextResponse.json(
        {
          error: 'Please check your reservation date, party size, and contact details.',
        },
        { status: 400 },
      );
    }

    console.error('[reservations.POST] database error:', error.code);
    return NextResponse.json(
      {
        error:
          'We were unable to save your reservation request right now. Please try again shortly.',
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      referenceId: reservationId.slice(0, 8).toUpperCase(),
      status: 'pending' as const,
      booking_date,
      booking_time,
      guests,
      message:
        'Your reservation request has been received with Pending status. Our dining room team will review availability and confirm your table directly.',
    },
    { status: 201 },
  );
}
