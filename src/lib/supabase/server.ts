import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabaseConfig } from './env';

type CookieToSet = { name: string; value: string; options: CookieOptions };

/**
 * Cookie-aware Supabase client for Server Components and Route Handlers.
 * Safely returns null if Supabase environment variables are not configured.
 */
export async function createServerSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component render where cookies are read-only.
          // Middleware refreshes session cookies automatically on subsequent requests.
        }
      },
    },
  });
}
