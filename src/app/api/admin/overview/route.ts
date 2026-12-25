import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/require-admin';

export const runtime = 'nodejs';

export async function GET() {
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

  const { supabase } = auth;

  const [totalRes, pendingRes, confirmedRes, cancelledRes, messagesRes] = await Promise.all([
    supabase.from('reservations').select('id', { count: 'exact', head: true }),
    supabase
      .from('reservations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('reservations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'confirmed'),
    supabase
      .from('reservations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'cancelled'),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }),
  ]);

  const firstError =
    totalRes.error ||
    pendingRes.error ||
    confirmedRes.error ||
    cancelledRes.error ||
    messagesRes.error;

  if (firstError) {
    console.error('[admin/overview.GET] query error:', firstError.code);
    return NextResponse.json(
      { error: 'Unable to load dashboard metrics from Supabase.' },
      { status: 500 },
    );
  }

  return NextResponse.json({
    totalReservations: totalRes.count ?? 0,
    pendingReservations: pendingRes.count ?? 0,
    confirmedReservations: confirmedRes.count ?? 0,
    cancelledReservations: cancelledRes.count ?? 0,
    totalContactMessages: messagesRes.count ?? 0,
  });
}
