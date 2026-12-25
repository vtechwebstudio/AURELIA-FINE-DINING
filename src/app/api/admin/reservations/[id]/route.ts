import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/require-admin';
import { isValidUuid } from '@/lib/utils';
import { reservationStatusUpdateSchema } from '@/lib/validation/reservation';

export const runtime = 'nodejs';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid reservation identifier.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const parsed = reservationStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Status must be pending, confirmed, or cancelled.' },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from('reservations')
    .update({ status: parsed.data.status })
    .eq('id', id)
    .select(
      'id, customer_name, email, phone, booking_date, booking_time, guests, special_requests, status, created_at, updated_at',
    )
    .maybeSingle();

  if (error) {
    console.error('[admin/reservations.PATCH] update error:', error.code);
    return NextResponse.json(
      { error: 'Unable to update reservation status.' },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ error: 'Reservation not found.' }, { status: 404 });
  }

  return NextResponse.json({ reservation: data });
}
