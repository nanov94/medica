-- Run in Supabase SQL Editor (Dashboard → SQL → New query).
-- Requires migration 012: npm run db:push  (or run this file after db push)
--
-- Values must match Edge Function secrets (WEBHOOK_SECRET, anon key, project URL).

INSERT INTO private.document_webhook_config (id, supabase_url, supabase_anon_key, webhook_secret)
VALUES (
  1,
  'https://YOUR_PROJECT_REF.supabase.co',
  'YOUR_ANON_KEY',
  'YOUR_WEBHOOK_SECRET'
)
ON CONFLICT (id) DO UPDATE SET
  supabase_url = EXCLUDED.supabase_url,
  supabase_anon_key = EXCLUDED.supabase_anon_key,
  webhook_secret = EXCLUDED.webhook_secret,
  updated_at = now();

-- Verify:
-- SELECT supabase_url, left(supabase_anon_key, 20) AS anon_prefix, webhook_secret IS NOT NULL AS has_secret
-- FROM private.document_webhook_config WHERE id = 1;
