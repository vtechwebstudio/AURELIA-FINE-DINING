import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { createPublicSupabaseClient } from '@/lib/supabase/public';
import { contactSchema } from '@/lib/validation/contact';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`contact:${clientIp}`, 8, 10 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many messages sent. Please wait a few minutes before submitting again.',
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

  const parsed = contactSchema.safeParse(body);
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
          'Message storage is not configured yet. Please configure Supabase environment variables to save inquiries.',
        code: 'SUPABASE_NOT_CONFIGURED',
      },
      { status: 503 },
    );
  }

  const messageId = randomUUID();
  const { name, email, subject, message, idempotency_key } = parsed.data;

  const { error } = await supabase.from('contact_messages').insert({
    id: messageId,
    name,
    email,
    subject,
    message,
    idempotency_key: idempotency_key ?? null,
  });

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        {
          error: 'This message has already been submitted. Our team will respond shortly.',
          code: 'DUPLICATE_MESSAGE',
        },
        { status: 409 },
      );
    }

    if (error.code === 'PGRST205' || error.code === '42P01') {
      return NextResponse.json(
        {
          error:
            'The contact_messages database table has not been created yet. Run supabase/migrations/001_initial_schema.sql in your Supabase SQL Editor.',
          code: 'SUPABASE_SCHEMA_MISSING',
        },
        { status: 503 },
      );
    }

    if (error.code === '23514') {
      return NextResponse.json(
        { error: 'Please ensure all fields meet the required length and format.' },
        { status: 400 },
      );
    }

    console.error('[contact.POST] database error:', error.code);
    return NextResponse.json(
      { error: 'We could not send your message right now. Please try again shortly.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      referenceId: messageId.slice(0, 8).toUpperCase(),
      message: 'Thank you for reaching out. Your message has been received by our concierge team.',
    },
    { status: 201 },
  );
}
