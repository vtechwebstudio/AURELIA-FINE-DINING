import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { AdminUser } from '@/types/database';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export type AdminAuthResult =
  | { status: 'unconfigured' }
  | { status: 'unauthenticated' }
  | { status: 'forbidden'; user: User }
  | { status: 'authorized'; user: User; admin: AdminUser; supabase: SupabaseClient };

/**
 * Verifies both:
 *   1. A cryptographically valid Supabase Auth session via `getUser()`.
 *   2. Explicit membership in `public.admin_users`.
 *
 * Arbitrary Supabase Auth users are always rejected with `forbidden`.
 */
export async function requireAdmin(): Promise<AdminAuthResult> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { status: 'unconfigured' };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: 'unauthenticated' };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id, email, full_name, role, created_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return { status: 'forbidden', user };
  }

  return {
    status: 'authorized',
    user,
    admin: adminRow as AdminUser,
    supabase,
  };
}
