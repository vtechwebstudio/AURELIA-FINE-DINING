import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Database, ShieldAlert } from 'lucide-react';
import { AureliaLogo } from '@/components/ui/AureliaLogo';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { requireAdmin } from '@/lib/auth/require-admin';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const auth = await requireAdmin();

  if (auth.status === 'unconfigured') {
    return (
      <main
        id="main-content"
        className="flex min-h-screen items-center justify-center bg-charcoal px-6 py-16 text-cream"
      >
        <div className="w-full max-w-xl border border-gold/35 bg-charcoal-soft p-8 sm:p-10">
          <AureliaLogo theme="light" showSubtext />
          <div className="mt-8 flex items-center gap-3 text-gold">
            <Database className="h-5 w-5" aria-hidden="true" />
            <span className="text-[0.72rem] font-medium uppercase tracking-[0.22em]">
              Setup Required
            </span>
          </div>
          <h1 className="mt-3 font-serif text-4xl font-light text-white">
            Connect Supabase to Enable the Dashboard
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-cream/75">
            The AURELIA admin dashboard reads live reservations, contact inquiries, and
            administrator permissions directly from Supabase PostgreSQL—no hardcoded sample
            records are used.
          </p>
          <ol className="mt-6 list-decimal space-y-2.5 pl-5 text-xs leading-relaxed text-cream/75">
            <li>Create a Supabase project and copy your Project URL and Publishable Key.</li>
            <li>
              Add them to <code className="text-gold-light">.env.local</code> (see{' '}
              <code className="text-gold-light">.env.example</code>).
            </li>
            <li>
              Run <code className="text-gold-light">supabase/migrations/001_initial_schema.sql</code>{' '}
              in the Supabase SQL Editor.
            </li>
            <li>
              Create an admin user in Supabase Authentication and authorize them via{' '}
              <code className="text-gold-light">supabase/seed_admin_example.sql</code>.
            </li>
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-primary">
              Back to Website
            </Link>
            <Link href="/admin/login" className="btn-outline-light">
              Go to Sign In
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (auth.status === 'unauthenticated') {
    redirect('/admin/login');
  }

  if (auth.status === 'forbidden') {
    return (
      <main
        id="main-content"
        className="flex min-h-screen items-center justify-center bg-charcoal px-6 py-16 text-cream"
      >
        <div className="w-full max-w-md border border-rose-500/35 bg-charcoal-soft p-8 text-center sm:p-10">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" aria-hidden="true" />
          <h1 className="mt-5 font-serif text-4xl font-light text-white">
            Unauthorized Account
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cream/70">
            The account <strong className="text-cream">{auth.user.email}</strong> is signed in
            but is not listed as an authorized AURELIA administrator.
          </p>
          <form action="/api/auth/logout" method="POST" className="mt-8">
            <button type="submit" className="btn-primary w-full">
              Sign Out
            </button>
          </form>
          <Link
            href="/"
            className="mt-5 inline-block text-xs uppercase tracking-[0.2em] text-cream/60 hover:text-gold"
          >
            Return Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <AdminDashboard
      admin={{
        email: auth.admin.email,
        full_name: auth.admin.full_name,
        role: auth.admin.role,
      }}
    />
  );
}
