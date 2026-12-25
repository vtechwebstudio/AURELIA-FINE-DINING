import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './env';

/**
 * Stateless Supabase client using the publishable (anon) key.
 * Used exclusively by public server route handlers for RLS-restricted INSERTs.
 * Never uses a service_role key and never persists sessions across requests.
 */
export function createPublicSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  return createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
