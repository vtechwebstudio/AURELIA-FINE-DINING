import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/require-admin';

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
  const searchParam = searchParams.get('q')?.trim();

  let query = auth.supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, created_at')
    .order('created_at', { ascending: false })
    .limit(250);

  if (searchParam) {
    const safeSearch = searchParam.replace(/[(),.*%\\]/g, '').trim();
    if (safeSearch.length > 0) {
      query = query.or(
        `name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%,subject.ilike.%${safeSearch}%,message.ilike.%${safeSearch}%`,
      );
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error('[admin/messages.GET] query error:', error.code);
    return NextResponse.json(
      { error: 'Unable to load contact messages from Supabase.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ messages: data ?? [] });
}
