import { supabaseServer } from '@/lib/supabase/server';
import { dataForSeoAuth, fetchLiveBacklinkCount } from '@/lib/dataforseo';

export async function POST() {
  try {
    const auth = dataForSeoAuth();
    if (!auth) {
      return new Response(JSON.stringify({
        error: 'DataForSEO is not configured. Add DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD to .env.local.',
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = supabaseServer();

    // Active queue: every listing attached to a paid order.
    const { data: listings, error: listingsError } = await supabase
      .from('listings')
      .select('id, website_url, backlink_count, orders!inner(status)')
      .eq('orders.status', 'paid');
    if (listingsError) throw listingsError;

    const results = [];

    for (const listing of listings) {
      if (!listing.website_url) continue;

      const before = listing.backlink_count ?? 0;
      let after = before;
      let status = 'ok';

      try {
        after = await fetchLiveBacklinkCount(listing.website_url, auth);
        const { error: updateError } = await supabase
          .from('listings')
          .update({ backlink_count: after, last_scraped_at: new Date().toISOString() })
          .eq('id', listing.id);
        if (updateError) throw updateError;
      } catch (err) {
        status = `error: ${err.message}`;
      }

      const line = `[${listing.website_url}] ${before} -> ${after} (${status})`;
      console.log(line);
      results.push({ website_url: listing.website_url, before, after, status });
    }

    return new Response(JSON.stringify({ synced: results.length, results }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
