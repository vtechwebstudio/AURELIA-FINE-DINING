# AURELIA — Fine Dining Full-Stack Website

A complete, production-quality fine dining restaurant platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod**, and **Supabase (PostgreSQL + Auth + Row Level Security)**.

> **Demo Content Note:** Restaurant contact details (address, phone, email), map coordinates, menu prices, chef persona, and guest testimonials are clearly labelled fictional placeholder content for showcase purposes. All reservations, contact inquiries, authentication sessions, and admin dashboard metrics use live **Supabase** data with zero hardcoded mock records.

---

## Features Implemented

### Customer Website (5 Pages)
- **Home (`/`)**: Full-screen editorial hero, sticky luxury navbar with custom monogram logo, restaurant introduction, signature dishes, cellar/private salon section, interactive gallery with native `<dialog>` lightbox, fictional sample testimonials, opening hours, and footer.
- **About (`/about`)**: Heritage story, culinary philosophy, Executive Chef introduction, Three Acts of the Evening, interior architecture photography, and four core pillars.
- **Menu (`/menu`)**: Seasonal catalog across Starters, Main Courses, Desserts, and Beverages with accessible ARIA category filters, dietary tags, pairing notes, and sample prices.
- **Reservations (`/reservations`)**: Complete validated form (name, email, phone, future date, selectable service time slot, 1–12 guests, special requests) with server-side validation, idempotency protection, duplicate-slot prevention, honeypot anti-spam field, and strict **Pending** status receipt (never displays Confirmed without admin action).
- **Contact (`/contact`)**: Validated contact inquiry form saved to Supabase, clearly labelled fictional address/contact details, opening hours, and a stylized SVG demo location map.

### Backend & Security
- **Server-side Route Handlers** (`/api/reservations`, `/api/contact`, `/api/auth/login`, `/api/auth/logout`, `/api/admin/*`).
- **Least-Privilege Supabase Architecture**: No `service_role` key is required anywhere in the frontend or standard runtime routes.
- **Row Level Security (RLS)** enabled on `admin_users`, `reservations`, and `contact_messages`.
  - Public visitors **cannot** `SELECT`, `UPDATE`, or `DELETE` reservations or contact messages.
  - Public inserts are constrained (`status = 'pending'`, valid lengths, future date trigger, unique active booking index).
  - Admin operations require both a cryptographically verified Supabase Auth user (`getUser()`) **and** membership in `public.admin_users`.
- **No public admin signup**: Only explicitly added administrators can access `/admin`.
- **Security Headers**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.

### Admin Portal (`/admin/login` & `/admin`)
- Protected via both Next.js middleware and server-side `requireAdmin()` guard.
- Unauthorized authenticated users are signed out on login and shown an explicit Unauthorized Account screen if accessing `/admin`.
- Live overview KPIs: Total, Pending, Confirmed, Cancelled reservations, and Total Contact Messages.
- Reservations management: Search, filter by date, filter by status, inspect full guest details, confirm/cancel/update status with confirmation dialogs.
- Contact management: Search and read full guest inquiry messages with one-click email reply.
- Responsive desktop table and mobile cards, loading skeletons, empty states, error states, and logout.

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in the variables:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (`http://localhost:3000` locally, or your production Vercel URL). |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL (`https://<project-ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your Supabase **Publishable** key (preferred). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional fallback if your project uses the legacy `anon` key name. **Never** place a `service_role` or secret key here. |

---

## Supabase Setup Instructions

If Supabase credentials are not yet configured, follow these exact steps:

1. **Create a Supabase Project**
   - Sign in at https://supabase.com/dashboard
   - Click **New Project**, choose an organization, set a project name (e.g., `aurelia-restaurant`), pick a strong database password, select a nearby region, and click **Create new project**.

2. **Obtain Project URL & Publishable Key**
   - Inside your project, navigate to **Project Settings → Data API** (or **API Keys**).
   - Copy the **Project URL** → paste into `NEXT_PUBLIC_SUPABASE_URL`.
   - Copy the **Publishable key** (or legacy **anon public** key) → paste into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

3. **Run the Database Migration**
   - Open **SQL Editor → New query**.
   - Copy the entire contents of [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
   - Paste and click **Run**.
   - This creates `public.admin_users`, `public.reservations`, `public.contact_messages`, helper function `public.is_admin()`, triggers, indexes, constraints, least-privilege grants, and RLS policies.

4. **Create Your First Authorized Administrator**
   - Go to **Authentication → Users → Add User → Create new user**.
   - Enter your admin email and a strong password, and check **Auto Confirm User**.
   - Open **SQL Editor → New query**, paste [`supabase/seed_admin_example.sql`](supabase/seed_admin_example.sql), replace `'admin@yourdomain.com'` with your new user's email, and click **Run**.
   - *(Optional security hardening)*: Under **Authentication → Providers → Email**, disable **Allow new users to sign up** if you never want public auth registrations.

5. **Run Locally**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 (public website) and http://localhost:3000/admin/login (admin portal).

---

## Verification & Build Commands

```bash
npm run typecheck        # TypeScript strict type checking
npm run lint             # ESLint validation
npm run test:validation  # Zod schema, date, phone, and UUID guard unit tests
npm run build            # Production Next.js build
npm run start            # Serve production build locally
```

---

## Vercel Deployment Instructions

1. Push this repository to GitHub, GitLab, or Bitbucket (ensure `.env.local` is **not** committed — it is ignored by `.gitignore`).
2. Sign in to https://vercel.com and click **Add New → Project**.
3. Import your repository. Vercel auto-detects **Next.js**.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SITE_URL` → your production URL (e.g., `https://aurelia-dining.vercel.app`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
5. Click **Deploy**.
6. After first deploy, verify in **Supabase → Authentication → URL Configuration** that your production URL is listed as the Site URL (and add it to Redirect URLs if needed).

---

## Production Configuration Checklist

- [ ] Replace fictional demo address, phone number, email, and map pin in `src/lib/data/restaurant.ts`.
- [ ] Confirm `NEXT_PUBLIC_SITE_URL` points to your live HTTPS domain.
- [ ] Verify `supabase/migrations/001_initial_schema.sql` executed with zero errors.
- [ ] Verify RLS is enabled on `admin_users`, `reservations`, and `contact_messages`.
- [ ] Create admin user in Supabase Auth and promote via `public.admin_users`.
- [ ] Disable public user signups in Supabase Auth settings.
- [ ] Confirm no `service_role` or secret keys appear in Vercel client env vars or Git history.
- [ ] Run `npm run typecheck && npm run lint && npm run build` cleanly before deploying.

## Final End-to-End Testing Checklist (After Connecting Supabase)

- [ ] Submit a reservation with valid future date → confirms **Pending** status receipt and row appears in Supabase `reservations` with `status = 'pending'`.
- [ ] Attempt submitting the same email + date + time again → returns `409 Conflict` duplicate message.
- [ ] Attempt submitting a past date, invalid email, invalid phone, or `guests = 0` / `13` → rejected client- and server-side.
- [ ] Submit a contact form message → row appears in Supabase `contact_messages`.
- [ ] Confirm anonymous `SELECT` on `reservations` and `contact_messages` via Supabase REST API returns `[]` / permission denied.
- [ ] Confirm anonymous `PATCH` to change a reservation's `status` is rejected.
- [ ] Sign in at `/admin/login` with an unauthorized Supabase Auth user → rejected with `403` and signed out.
- [ ] Sign in at `/admin/login` with an authorized `admin_users` account → dashboard loads real Supabase counts and records.
- [ ] Confirm and cancel a reservation from `/admin` → confirmation dialog appears, status persists after page reload, KPI counts update.
- [ ] View contact messages and open message detail modal in `/admin`.
- [ ] Click **Log Out** → session clears and visiting `/admin` redirects to `/admin/login`.
