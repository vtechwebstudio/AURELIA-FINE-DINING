import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`admin-login:${clientIp}`, 12, 15 * 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Please wait before trying again.' },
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
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please provide a valid email address and password.' },
      { status: 400 },
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          'Supabase authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY first.',
        code: 'SUPABASE_NOT_CONFIGURED',
      },
      { status: 503 },
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 },
    );
  }

  // Enforce explicit authorization against public.admin_users
  const { data: adminRecord, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id, email, full_name, role')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    // Sign out immediately so unauthorized accounts do not retain a lingering admin cookie
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error:
          'This account is not authorized to access the AURELIA admin dashboard.',
        code: 'UNAUTHORIZED_ADMIN',
      },
      { status: 403 },
    );
  }

  return NextResponse.json({
    admin: {
      email: adminRecord.email,
      full_name: adminRecord.full_name,
      role: adminRecord.role,
    },
  });
}
