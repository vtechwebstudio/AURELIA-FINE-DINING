```sql
-- =============================================================================
-- AURELIA Fine Dining — Safely Authorize an Existing Supabase Auth User
-- File: supabase/seed_admin_example.sql
--
-- IMPORTANT SECURITY INSTRUCTIONS:
--   1. Do NOT hardcode passwords in SQL or commit real admin credentials.
--   2. First create the user manually in Supabase Dashboard:
--      Authentication -> Users -> Add User
--      (enter a real email + strong unique password, check "Auto Confirm User").
--   3. Update the constants in the declare block below:
--        - v_target_email: exact email of the verified Auth user
--        - v_full_name:    display name shown in the dashboard header
--        - v_role:         defaults to least-privilege 'admin'. Set to
--                          'super_admin' ONLY for the primary owner account.
--        - v_allow_role_change: leave false to prevent accidental promotion
--                          or demotion of an existing admin record on re-run.
--   4. Run this script in the Supabase SQL Editor. It aborts with a clear
--      ERROR message if no matching confirmed Auth user exists or if multiple
--      records match.
-- =============================================================================

DO $$
DECLARE
  -- ---- Edit these values before running in the Supabase SQL Editor ----
  v_target_email      CONSTANT TEXT    := 'vinayakballa3118@gmail.com';
  v_full_name         CONSTANT TEXT    := 'VINAYAK BALLA';
  v_role              CONSTANT TEXT    := 'admin';  -- 'admin' or 'super_admin'
  v_allow_role_change CONSTANT BOOLEAN := FALSE;
  -- ---------------------------------------------------------------------

  v_normalized_email TEXT;
  v_normalized_name  TEXT;
  v_match_count      INTEGER;
  v_user_id          UUID;
  v_confirmed_at     TIMESTAMPTZ;
  v_existing_role    TEXT;

BEGIN
  v_normalized_email :=
    pg_catalog.lower(pg_catalog.btrim(COALESCE(v_target_email, '')));

  v_normalized_name :=
    pg_catalog.btrim(COALESCE(v_full_name, ''));

  -- 1. Reject untouched placeholder or reserved demo email addresses
  IF v_normalized_email = ''
     OR v_normalized_email = 'admin@yourdomain.com'
     OR v_normalized_email LIKE '%.example'
     OR v_normalized_email LIKE '%.test'
     OR v_normalized_email NOT LIKE '%@%' THEN

    RAISE EXCEPTION
      'Aborted: Replace v_target_email with a real, confirmed Supabase Auth user email.';
  END IF;

  -- 2. Validate role and display name explicitly
  IF v_role NOT IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION
      'Aborted: Invalid v_role. Allowed values are admin or super_admin.';
  END IF;

  IF v_normalized_name = ''
     OR pg_catalog.char_length(v_normalized_name) > 120 THEN
    RAISE EXCEPTION
      'Aborted: v_full_name must contain between 1 and 120 characters.';
  END IF;

  -- 3. Require exactly one matching account in auth.users
  SELECT pg_catalog.count(*)::INTEGER
    INTO v_match_count
  FROM auth.users u
  WHERE pg_catalog.lower(pg_catalog.btrim(u.email)) = v_normalized_email;

  IF v_match_count = 0 THEN
    RAISE EXCEPTION
      'Aborted: No Supabase Auth user found matching "%". Create this user first.',
      v_normalized_email;
  END IF;

  IF v_match_count > 1 THEN
    RAISE EXCEPTION
      'Aborted: Found % auth.users records matching "%". Resolve duplicate accounts first.',
      v_match_count,
      v_normalized_email;
  END IF;

  -- 4. Fetch the unique Auth user and require a confirmed email address
  SELECT u.id, u.email_confirmed_at
    INTO v_user_id, v_confirmed_at
  FROM auth.users u
  WHERE pg_catalog.lower(pg_catalog.btrim(u.email)) = v_normalized_email;

  IF v_confirmed_at IS NULL THEN
    RAISE EXCEPTION
      'Aborted: Auth user "%" exists, but its email is not confirmed yet.',
      v_normalized_email;
  END IF;

  -- 5. Guard against accidental role promotion or demotion
  SELECT au.role
    INTO v_existing_role
  FROM public.admin_users au
  WHERE au.user_id = v_user_id;

  IF FOUND THEN

    IF v_existing_role <> v_role AND NOT v_allow_role_change THEN
      RAISE EXCEPTION
        'Aborted: "%" already has role "%". Explicitly enable v_allow_role_change to change it.',
        v_normalized_email,
        v_existing_role;
    END IF;

    UPDATE public.admin_users
       SET email     = v_normalized_email,
           full_name = v_normalized_name,
           role      = v_role
     WHERE user_id   = v_user_id;

    RAISE NOTICE
      'UPDATED: Admin record for "%" (id: %) updated. Role: "%".',
      v_normalized_email,
      v_user_id,
      v_role;

  ELSE

    INSERT INTO public.admin_users (
      user_id,
      email,
      full_name,
      role
    )
    VALUES (
      v_user_id,
      v_normalized_email,
      v_normalized_name,
      v_role
    );

    RAISE NOTICE
      'SUCCESS: Authorized "%" (id: %) with role "%".',
      v_normalized_email,
      v_user_id,
      v_role;

  END IF;

END $$;

-- Optional verification query (uncomment to confirm after running):
-- SELECT user_id, email, full_name, role, created_at
-- FROM public.admin_users
-- ORDER BY created_at DESC;
```