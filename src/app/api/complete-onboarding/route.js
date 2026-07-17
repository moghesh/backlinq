import { supabaseServer } from '@/lib/supabase/server';

export async function POST(req) {
  try {
    const {
      sessionId, appName, tagline, shortDesc, logoUrl, websiteUrl,
      pricingModel, targetCategories, twitterUrl, linkedinUrl,
    } = await req.json();

    if (!sessionId || !appName) {
      return new Response(JSON.stringify({ error: 'sessionId and appName are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = supabaseServer();

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, tier, status')
      .eq('stripe_session_id', sessionId)
      .single();
    if (orderError || !order) {
      return new Response(JSON.stringify({ error: 'Order not found for this session' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (order.status !== 'paid') {
      return new Response(JSON.stringify({ error: 'Order has not been paid' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .upsert({
        order_id: order.id,
        app_name: appName,
        tagline,
        short_desc: shortDesc,
        logo_url: logoUrl,
        website_url: websiteUrl,
        pricing_model: pricingModel,
        target_categories: targetCategories,
        twitter_url: twitterUrl,
        linkedin_url: linkedinUrl,
      }, { onConflict: 'order_id' })
      .select('id')
      .single();
    if (listingError) throw listingError;

    const { data: dirs, error: dirsError } = await supabase
      .from('directories')
      .select('id')
      .lte('min_tier', order.tier);
    if (dirsError) throw dirsError;

    if (dirs.length) {
      const rows = dirs.map((d) => ({ listing_id: listing.id, directory_id: d.id, status: 'queued' }));
      const { error: subError } = await supabase
        .from('submissions')
        .upsert(rows, { onConflict: 'listing_id,directory_id', ignoreDuplicates: true });
      if (subError) throw subError;
    }

    return new Response(JSON.stringify({ listingId: listing.id }), {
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
