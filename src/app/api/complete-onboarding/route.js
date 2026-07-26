import { supabaseServer } from '@/lib/supabase/server';

export async function POST(req) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing auth token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const {
      appName, tagline, shortDesc, logoUrl, websiteUrl,
      pricingModel, targetCategories, twitterUrl, linkedinUrl,
      companyTwitterUrl, companyLinkedinUrl,
      additionalLinks, galleryImages, videoUrl,
    } = await req.json();

    if (!appName) {
      return new Response(JSON.stringify({ error: 'appName is required' }), {
        status: 400,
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
      .select('id, tier, status')
      .eq('user_id', userData.user.id)
      .eq('status', 'paid')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (orderError) throw orderError;
    if (!order) {
      return new Response(JSON.stringify({ error: 'No paid order found for this account' }), {
        status: 404,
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
        company_twitter_url: companyTwitterUrl,
        company_linkedin_url: companyLinkedinUrl,
        additional_links: additionalLinks || [],
        gallery_images: galleryImages || [],
        video_url: videoUrl || null,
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
