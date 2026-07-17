import Stripe from 'stripe';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(req) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return new Response(JSON.stringify({ error: 'Stripe is not configured.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sessionId = new URL(req.url).searchParams.get('session_id');
    if (!sessionId) {
      return new Response(JSON.stringify({ error: 'session_id is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const paid = session.payment_status === 'paid';
    const tier = session.metadata?.tier ? Number(session.metadata.tier) : null;
    const email = session.customer_details?.email || null;

    let orderId = null;

    if (paid && email && tier && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const supabase = supabaseServer();

      // Find-or-create the Supabase auth user for this email so the order
      // has a real user_id to attach to, without waiting for them to click
      // a magic link first.
      const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
        type: 'magiclink',
        email,
      });
      if (linkError) throw linkError;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .upsert({
          user_id: linkData.user.id,
          stripe_session_id: sessionId,
          tier,
          amount_cents: session.amount_total,
          status: 'paid',
        }, { onConflict: 'stripe_session_id' })
        .select('id')
        .single();
      if (orderError) throw orderError;

      orderId = order.id;
    }

    return new Response(JSON.stringify({ paid, tier, email, orderId }), {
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
