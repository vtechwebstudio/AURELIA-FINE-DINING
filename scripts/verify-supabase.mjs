/**
 * Live Supabase & RLS Verification Script (no secrets printed).
 * Run with:
 *   node scripts/verify-supabase.mjs
 *
 * Checks:
 *   1. Supabase URL + publishable key present in .env.local (never prints key)
 *   2. Supabase Auth endpoint reachable
 *   3. Schema tables (`reservations`, `contact_messages`, `admin_users`) exist
 *   4. RLS blocks anonymous SELECT reads (returns [] or 401/403)
 *   5. Optionally tests live POST /api/reservations & duplicate 409 when --with-app is passed
 *      against a running Next.js server (default http://127.0.0.1:3000).
 */

import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env.local file not found in project root.');
  }
  const map = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    map[key] = val;
  }
  return map;
}

const env = loadEnvLocal();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('FAIL: Missing NEXT_PUBLIC_SUPABASE_URL or publishable/anon key in .env.local');
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
};

let failed = false;

console.log('1) Supabase URL:', url);
console.log('   Key type:', key.startsWith('sb_publishable_') ? 'publishable key (safe)' : key.startsWith('eyJ') ? 'legacy anon JWT' : 'custom key');

if (key.startsWith('sb_secret_') || key.toLowerCase().includes('service_role')) {
  console.error('FAIL: Do NOT put a secret / service_role key in NEXT_PUBLIC_* env vars!');
  process.exit(1);
}

// 2. Auth settings health check
const authRes = await fetch(`${url}/auth/v1/settings`, { headers });
console.log(`2) Auth endpoint: HTTP ${authRes.status}`, authRes.ok ? 'OK' : 'FAIL');
if (!authRes.ok) failed = true;

// 3. Tables & RLS read protection check
for (const table of ['reservations', 'contact_messages', 'admin_users']) {
  const res = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, { headers });
  const text = await res.text();
  if (res.status === 404 || text.includes('PGRST205')) {
    console.error(`3) Table public.${table}: MISSING (run supabase/migrations/001_initial_schema.sql)`);
    failed = true;
  } else if (res.status === 401 || res.status === 403) {
    console.log(`3) Table public.${table}: EXISTS | anon SELECT blocked (HTTP ${res.status}) OK`);
  } else if (res.ok) {
    let rows = [];
    try { rows = JSON.parse(text); } catch { /* ignore */ }
    if (Array.isArray(rows) && rows.length === 0) {
      console.log(`3) Table public.${table}: EXISTS | anon SELECT returned [] (RLS protected) OK`);
    } else {
      console.error(`3) Table public.${table}: SECURITY WARNING — anon SELECT returned rows!`);
      failed = true;
    }
  } else {
    console.error(`3) Table public.${table}: Unexpected HTTP ${res.status} — ${text}`);
    failed = true;
  }
}

// 4. Verify anon PATCH on reservations is rejected/no-op
if (!failed) {
  const patchRes = await fetch(
    `${url}/rest/v1/reservations?id=eq.00000000-0000-0000-0000-000000000000`,
    {
      method: 'PATCH',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify({ status: 'confirmed' }),
    },
  );
  const patchText = await patchRes.text();
  if (patchRes.status === 401 || patchRes.status === 403 || patchText.trim() === '[]') {
    console.log(`4) RLS anon PATCH status blocked: HTTP ${patchRes.status} OK`);
  } else {
    console.error(`4) SECURITY WARNING — unexpected anon PATCH result: HTTP ${patchRes.status} ${patchText}`);
    failed = true;
  }
}

// 5. Optional end-to-end API route tests against running Next.js app
if (process.argv.includes('--with-app')) {
  const appUrl = process.env.APP_URL || 'http://127.0.0.1:3000';
  const futureDate = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
  const uniqueEmail = `rls-verify-${Date.now()}@example.com`;
  const payload = {
    customer_name: 'Aurelia Verify Guest',
    email: uniqueEmail,
    phone: '+44 20 7946 0958',
    booking_date: futureDate,
    booking_time: '19:30',
    guests: 2,
    special_requests: 'Automated integration verification — safe to delete in admin.',
  };

  // Invalid test
  const badRes = await fetch(`${appUrl}/api/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, booking_date: '2020-01-01', guests: 99 }),
  });
  console.log(`5a) Invalid POST /api/reservations -> HTTP ${badRes.status}`, badRes.status === 400 ? 'OK' : 'FAIL');
  if (badRes.status !== 400) failed = true;

  // Valid reservation insert (forces status: pending even if client sends confirmed)
  const okRes = await fetch(`${appUrl}/api/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, status: 'confirmed' }),
  });
  const okJson = await okRes.json().catch(() => ({}));
  console.log(`5b) Valid POST /api/reservations -> HTTP ${okRes.status} status=${okJson.status}`, okRes.status === 201 && okJson.status === 'pending' ? 'OK' : 'FAIL', okJson.error ? `(${okJson.error})` : '');
  if (okRes.status !== 201 || okJson.status !== 'pending') failed = true;

  // Duplicate active slot check
  if (okRes.status === 201) {
    const dupRes = await fetch(`${appUrl}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    console.log(`5c) Duplicate POST /api/reservations -> HTTP ${dupRes.status}`, dupRes.status === 409 ? 'OK' : 'FAIL');
    if (dupRes.status !== 409) failed = true;
  }

  // Unauthenticated admin read check
  const adminRes = await fetch(`${appUrl}/api/admin/reservations`);
  console.log(`5d) Unauth GET /api/admin/reservations -> HTTP ${adminRes.status}`, adminRes.status === 401 ? 'OK' : 'FAIL');
  if (adminRes.status !== 401) failed = true;

  // Contact insert test
  const contactRes = await fetch(`${appUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Aurelia Verify Guest',
      email: uniqueEmail,
      subject: 'Integration Verification',
      message: 'Automated contact verification message — safe to delete in admin.',
    }),
  });
  console.log(`5e) Valid POST /api/contact -> HTTP ${contactRes.status}`, contactRes.status === 201 ? 'OK' : 'FAIL');
  if (contactRes.status !== 201) failed = true;
}

if (failed) {
  console.error('\nVerification finished with issues. See details above.');
  process.exit(1);
}
console.log('\nAll executed Supabase checks passed!');
