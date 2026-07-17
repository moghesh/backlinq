import { supabaseServer } from '@/lib/supabase/server';

const STATUS_LABELS = { queued: 'Queued', submitting: 'Submitting', submitted: 'Submitted', live: 'Live', failed: 'Failed' };

export async function GET(req) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing auth token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = supabaseServer();
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, tier, created_at')
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (orderError) throw orderError;

    if (!order) {
      return new Response(JSON.stringify({ hasOrder: false, email: userData.user.email }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .select('*')
      .eq('order_id', order.id)
      .maybeSingle();
    if (listingError) throw listingError;

    let directories = [];
    if (listing) {
      const { data: subs, error: subsError } = await supabase
        .from('submissions')
        .select('status, directories(name, url, dr, category)')
        .eq('listing_id', listing.id);
      if (subsError) throw subsError;

      directories = (subs || []).map((s, i) => ({
        id: i + 1,
        name: s.directories.name,
        url: s.directories.url,
        dr: s.directories.dr,
        category: s.directories.category,
        status: STATUS_LABELS[s.status] || s.status,
      }));
    }

    return new Response(JSON.stringify({
      hasOrder: true,
      email: userData.user.email,
      tier: order.tier,
      listing,
      directories,
    }), {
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
