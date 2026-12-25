-- =============================================================================
-- AURELIA Fine Dining — Hardened Supabase PostgreSQL Schema & Security Setup
-- Migration: 001_initial_schema.sql
--
-- How to run:
--   1. Open your Supabase Dashboard -> SQL Editor -> New Query
--   2. Paste the entire contents of this file and click "Run"
--   3. Create your admin user in Authentication -> Users -> Add User
--      (check "Auto Confirm User" and use a strong unique password)
--   4. Promote that user using `supabase/seed_admin_example.sql`
--
-- Notes:
--   * Idempotent: safe to re-run in the Supabase SQL Editor.
--   * Uses built-in pg_catalog.gen_random_uuid() (PostgreSQL 13+; no pgcrypto
--     extension required in the public schema).
--   * All functions set `search_path = ''` and use fully qualified references.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Authorized Administrators Table & Role Helpers
--    Only users explicitly listed here with a valid role can access admin data.
--    Arbitrary Supabase Auth users CANNOT read or modify any restaurant records.
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (
    pg_catalog.char_length(email) <= 254
    and email = pg_catalog.lower(pg_catalog.btrim(email))
    and email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
  ),
  full_name text not null default '' check (pg_catalog.char_length(full_name) <= 120),
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default pg_catalog.now()
);

comment on table public.admin_users is
  'Explicit allowlist of authorized AURELIA administrators. Managed only via SQL Editor / service_role.';

comment on column public.admin_users.role is
  'admin: view/update reservations and view contact messages. super_admin: also view all admin_users and delete records.';

-- Normalize admin_users email/full_name before any write (SQL Editor or service_role)
create or replace function public.normalize_admin_user_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.email = pg_catalog.lower(pg_catalog.btrim(new.email));
  new.full_name = pg_catalog.btrim(coalesce(new.full_name, ''));
  return new;
end;
$$;

revoke all on function public.normalize_admin_user_fields() from public, anon, authenticated;

drop trigger if exists trg_admin_users_normalize on public.admin_users;
create trigger trg_admin_users_normalize
  before insert or update on public.admin_users
  for each row
  execute function public.normalize_admin_user_fields();

-- Role helper: returns true for explicitly authorized 'admin' or 'super_admin'.
-- SECURITY DEFINER avoids recursive RLS evaluation on public.admin_users.
-- Empty search_path + fully qualified names prevent search-path hijacking.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = (select auth.uid())
      and au.role in ('admin', 'super_admin')
  );
$$;

-- Role helper: returns true strictly for 'super_admin' accounts.
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = (select auth.uid())
      and au.role = 'super_admin'
  );
$$;

-- Explicitly revoke PUBLIC and anon execute privileges on SECURITY DEFINER helpers.
-- Only authenticated callers may invoke them (via RLS policies or session checks).
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.is_super_admin() from public, anon, authenticated;
grant execute on function public.is_super_admin() to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Reservations Table
-- -----------------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  customer_name text not null check (
    pg_catalog.char_length(pg_catalog.btrim(customer_name)) between 2 and 120
  ),
  email text not null check (
    pg_catalog.char_length(email) <= 254
    and email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
  ),
  phone text not null check (
    pg_catalog.char_length(pg_catalog.btrim(phone)) between 7 and 30
    and phone ~ '^[0-9+\-\s().]+$'
  ),
  booking_date date not null,
  booking_time time not null,
  guests integer not null check (guests between 1 and 12),
  special_requests text not null default '' check (pg_catalog.char_length(special_requests) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  idempotency_key text unique check (
    idempotency_key is null or pg_catalog.char_length(idempotency_key) between 12 and 128
  ),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

comment on table public.reservations is
  'Customer table reservation requests. Public submissions always enter as pending.';

-- Indexes for dashboard filtering, sorting, and duplicate prevention
create index if not exists idx_reservations_booking_date
  on public.reservations (booking_date asc);

create index if not exists idx_reservations_status
  on public.reservations (status);

create index if not exists idx_reservations_created_at
  on public.reservations (created_at desc);

create index if not exists idx_reservations_date_time_status
  on public.reservations (booking_date, booking_time, status);

-- Prevent duplicate active bookings for the same email, date, and time
-- (Cancelled bookings do NOT block a guest from rebooking the same slot.)
create unique index if not exists idx_reservations_unique_active_slot
  on public.reservations (pg_catalog.lower(email), booking_date, booking_time)
  where status in ('pending', 'confirmed');

-- Prevent past-date inserts at the database level (without blocking admin
-- status updates on historical records).
create or replace function public.enforce_future_reservation_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.booking_date < current_date then
    raise exception 'Reservation date cannot be in the past.'
      using errcode = '22007';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_future_reservation_date() from public, anon, authenticated;

drop trigger if exists trg_reservations_future_date on public.reservations;
create trigger trg_reservations_future_date
  before insert on public.reservations
  for each row
  execute function public.enforce_future_reservation_date();

-- Maintain updated_at and keep created_at immutable on updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_at = old.created_at;
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

drop trigger if exists trg_reservations_updated_at on public.reservations;
create trigger trg_reservations_updated_at
  before update on public.reservations
  for each row
  execute function public.set_updated_at();

-- Normalize email and trimmed text fields on write
create or replace function public.normalize_reservation_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.customer_name = pg_catalog.btrim(new.customer_name);
  new.email = pg_catalog.lower(pg_catalog.btrim(new.email));
  new.phone = pg_catalog.btrim(new.phone);
  new.special_requests = pg_catalog.btrim(coalesce(new.special_requests, ''));
  return new;
end;
$$;

revoke all on function public.normalize_reservation_fields() from public, anon, authenticated;

drop trigger if exists trg_reservations_normalize on public.reservations;
create trigger trg_reservations_normalize
  before insert or update on public.reservations
  for each row
  execute function public.normalize_reservation_fields();

-- -----------------------------------------------------------------------------
-- 3. Contact Messages Table
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  name text not null check (
    pg_catalog.char_length(pg_catalog.btrim(name)) between 2 and 120
  ),
  email text not null check (
    pg_catalog.char_length(email) <= 254
    and email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
  ),
  subject text not null check (
    pg_catalog.char_length(pg_catalog.btrim(subject)) between 2 and 180
  ),
  message text not null check (
    pg_catalog.char_length(pg_catalog.btrim(message)) between 10 and 3000
  ),
  idempotency_key text unique check (
    idempotency_key is null or pg_catalog.char_length(idempotency_key) between 12 and 128
  ),
  created_at timestamptz not null default pg_catalog.now()
);

comment on table public.contact_messages is
  'Customer inquiries submitted via the public AURELIA Contact page.';

create index if not exists idx_contact_messages_created_at
  on public.contact_messages (created_at desc);

create index if not exists idx_contact_messages_email
  on public.contact_messages (pg_catalog.lower(email));

create or replace function public.normalize_contact_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.name = pg_catalog.btrim(new.name);
  new.email = pg_catalog.lower(pg_catalog.btrim(new.email));
  new.subject = pg_catalog.btrim(new.subject);
  new.message = pg_catalog.btrim(new.message);
  return new;
end;
$$;

revoke all on function public.normalize_contact_fields() from public, anon, authenticated;

drop trigger if exists trg_contact_normalize on public.contact_messages;
create trigger trg_contact_normalize
  before insert or update on public.contact_messages
  for each row
  execute function public.normalize_contact_fields();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) & Least-Privilege Grants
-- -----------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.reservations enable row level security;
alter table public.contact_messages enable row level security;

-- Revoke ALL default privileges from PUBLIC, anon, and authenticated first
revoke all on table public.admin_users from public, anon, authenticated;
revoke all on table public.reservations from public, anon, authenticated;
revoke all on table public.contact_messages from public, anon, authenticated;

-- Admin Users:
--   * No client INSERT, UPDATE, or DELETE is ever permitted.
--   * Standard 'admin' may SELECT only their own membership row.
--   * 'super_admin' may SELECT all admin_users rows for auditing.
grant select on table public.admin_users to authenticated;

drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self"
  on public.admin_users
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or public.is_super_admin()
  );

-- Reservations:
--   * Public (anon) & non-admin authenticated users may ONLY INSERT pending rows
--     into explicitly allowlisted columns (cannot spoof created_at/updated_at).
--   * Public users CANNOT SELECT, UPDATE, or DELETE reservations.
--   * Both 'admin' and 'super_admin' (is_admin()) may SELECT and UPDATE
--     operational reservation columns.
--   * Only 'super_admin' (is_super_admin()) may DELETE reservations.
grant insert (
  id,
  customer_name,
  email,
  phone,
  booking_date,
  booking_time,
  guests,
  special_requests,
  status,
  idempotency_key
) on table public.reservations to anon, authenticated;

grant select on table public.reservations to authenticated;
grant update (
  status,
  booking_date,
  booking_time,
  guests,
  special_requests
) on table public.reservations to authenticated;
grant delete on table public.reservations to authenticated;

drop policy if exists "reservations_public_insert_pending" on public.reservations;
create policy "reservations_public_insert_pending"
  on public.reservations
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and guests between 1 and 12
    and booking_date >= current_date
    and pg_catalog.char_length(pg_catalog.btrim(customer_name)) between 2 and 120
    and pg_catalog.char_length(pg_catalog.btrim(phone)) between 7 and 30
    and pg_catalog.char_length(coalesce(special_requests, '')) <= 1000
  );

drop policy if exists "reservations_admin_select" on public.reservations;
create policy "reservations_admin_select"
  on public.reservations
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "reservations_admin_update" on public.reservations;
create policy "reservations_admin_update"
  on public.reservations
  for update
  to authenticated
  using (public.is_admin())
  with check (
    public.is_admin()
    and status in ('pending', 'confirmed', 'cancelled')
  );

drop policy if exists "reservations_admin_delete" on public.reservations;
drop policy if exists "reservations_super_admin_delete" on public.reservations;
create policy "reservations_super_admin_delete"
  on public.reservations
  for delete
  to authenticated
  using (public.is_super_admin());

-- Contact Messages:
--   * Public (anon) & non-admin authenticated users may ONLY INSERT valid rows
--     into explicitly allowlisted columns (cannot spoof created_at).
--   * Public users CANNOT SELECT, UPDATE, or DELETE contact messages.
--   * Both 'admin' and 'super_admin' (is_admin()) may SELECT contact messages.
--   * Only 'super_admin' (is_super_admin()) may DELETE contact messages.
grant insert (
  id,
  name,
  email,
  subject,
  message,
  idempotency_key
) on table public.contact_messages to anon, authenticated;

grant select, delete on table public.contact_messages to authenticated;

drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    pg_catalog.char_length(pg_catalog.btrim(name)) between 2 and 120
    and pg_catalog.char_length(pg_catalog.btrim(subject)) between 2 and 180
    and pg_catalog.char_length(pg_catalog.btrim(message)) between 10 and 3000
  );

drop policy if exists "contact_messages_admin_select" on public.contact_messages;
create policy "contact_messages_admin_select"
  on public.contact_messages
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "contact_messages_admin_delete" on public.contact_messages;
drop policy if exists "contact_messages_super_admin_delete" on public.contact_messages;
create policy "contact_messages_super_admin_delete"
  on public.contact_messages
  for delete
  to authenticated
  using (public.is_super_admin());

-- -----------------------------------------------------------------------------
-- Optional SQL Editor verification queries (uncomment to run manually):
--
-- select tablename, rowsecurity
-- from pg_catalog.pg_tables
-- where schemaname = 'public'
--   and tablename in ('admin_users', 'reservations', 'contact_messages');
--
-- select schemaname, tablename, policyname, roles, cmd
-- from pg_catalog.pg_policies
-- where schemaname = 'public'
-- order by tablename, cmd, policyname;
-- -----------------------------------------------------------------------------
