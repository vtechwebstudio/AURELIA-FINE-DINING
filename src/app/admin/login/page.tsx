import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { AureliaLogo } from '@/components/ui/AureliaLogo';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default function AdminLoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-charcoal px-6 py-16 text-cream"
    >
      <div className="w-full max-w-md">
        <div className="mb-10 flex flex-col items-center text-center">
          <Link href="/" aria-label="Return to AURELIA website">
            <AureliaLogo theme="light" showSubtext />
          </Link>
          <p className="eyebrow-light mt-8 justify-center">Restricted Staff Access</p>
          <h1 className="mt-3 font-serif text-4xl font-light text-white">
            Administrator Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-cream/65">
            Access is limited strictly to explicitly authorized AURELIA administrator accounts.
            Public registration is disabled.
          </p>
        </div>

        {!configured && (
          <div className="mb-6 flex items-start gap-3 border border-gold/40 bg-gold/10 p-4 text-xs leading-relaxed text-cream/90">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <p className="font-semibold uppercase tracking-[0.14em] text-gold">
                Supabase Not Configured
              </p>
              <p className="mt-1 text-cream/75">
                Configure <code className="text-gold-light">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="text-gold-light">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
                <code className="text-gold-light">.env.local</code>, then run{' '}
                <code className="text-gold-light">supabase/migrations/001_initial_schema.sql</code>.
              </p>
            </div>
          </div>
        )}

        <AdminLoginForm configured={configured} />

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cream/60 transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to Restaurant Website
          </Link>
        </div>
      </div>
    </main>
  );
}
