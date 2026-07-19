'use client';

import { useEffect } from 'react';
import useSWR from 'swr';
import { supabaseBrowser } from '@/lib/supabase/client';

async function fetchMe() {
  const { data: { session } } = await supabaseBrowser.auth.getSession();
  if (!session) return { signedOut: true };

  const res = await fetch('/api/me', {
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load account data');
  return { ...data, signedOut: false };
}

// Shared across every page that calls it — first page to mount fetches once,
// every other page (dashboard/onboarding/submission) reuses the same cached
// result instead of hitting /api/me again on navigation. Call mutate() after
// a write (e.g. saving the submission form) to refresh the shared cache.
export function useMe() {
  const { data, error, isLoading, mutate } = useSWR('me', fetchMe, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
  });

  useEffect(() => {
    const { data: { subscription } } = supabaseBrowser.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        mutate();
      }
    });
    return () => subscription.unsubscribe();
  }, [mutate]);

  return { data, error, isLoading, mutate };
}
