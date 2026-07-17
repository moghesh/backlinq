import { createClient } from '@supabase/supabase-js';

// Server-only. Uses the service_role key, which bypasses row-level security,
// so this must never be imported from a client component.
export function supabaseServer() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  );
}
