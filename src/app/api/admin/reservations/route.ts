import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/require-admin';
import { isValidIsoDate, RESERVATION_STATUSES } from '@/lib/validation/reservation';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.status === 'unconfigured') {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }
  if (auth.status === 'unauthenticated') {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (auth.status === 'forbidden') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get('status')?.trim();
  const dateParam = searchParams.get('date')?.trim();
  const searchParam = searchParams.get('q')?.trim();

  let query = auth.supabase
    .from('reservations')
    .select(
      'id, customer_name, email, phone, booking_date, booking_time, guests, special_requests, status, created_at, updated_at',
    )
    .order('booking_date', { ascending: true })
    .order('booking_time', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(250);

  if (
    statusParam &&
    statusParam !== 'all' &&
    (RESERVATION_STATUSES as readonly string[]).includes(statusParam)
  ) {
    query = query.eq('status', statusParam);
  }

  if (dateParam && isValidIsoDate(dateParam)) {
    query = query.eq('booking_date', dateParam);
  }

  if (searchParam) {
    // Strip characters with special meaning in PostgREST filter expressions
    const safeSearch = searchParam.replace(/[(),.*%\\]/g, '').trim();
    if (safeSearch.length > 0) {
      query = query.or(
        `customer_name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%,phone.ilike.%${safeSearch}%,special_requests.ilike.%${safeSearch}%`,
      );
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error('[admin/reservations.GET] query error:', error.code);
    return NextResponse.json(
      { error: 'Unable to load reservations from Supabase.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ reservations: data ?? [] });
}
