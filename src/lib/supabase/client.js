import { createClient } from '@supabase/supabase-js';

// Browser-safe. Uses the anon key and is only ever used for auth
// (signInWithOtp magic links) — never for reading/writing app data directly.
export const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
