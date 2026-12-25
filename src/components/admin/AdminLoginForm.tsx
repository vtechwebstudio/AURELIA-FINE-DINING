'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from 'lucide-react';

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || 'Unable to sign in. Please verify your credentials.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error while signing in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-gold/25 bg-charcoal-soft p-7 shadow-editorial sm:p-9"
      aria-label="Administrator login form"
    >
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs leading-relaxed text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-2 block text-[0.7rem] font-medium uppercase tracking-[0.2em] text-cream/75"
          >
            Administrator Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="admin@yourdomain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading || !configured}
            className="input-editorial-dark"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-2 block text-[0.7rem] font-medium uppercase tracking-[0.2em] text-cream/75"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading || !configured}
              className="input-editorial-dark pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-cream/55 transition-colors hover:text-gold"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !configured}
        className="btn-primary mt-8 w-full py-3.5"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Verifying…
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Sign In Securely
          </>
        )}
      </button>
    </form>
  );
}
