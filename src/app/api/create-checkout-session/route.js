import Stripe from 'stripe';

const TIERS = {
  1: { name: 'Tier 1: The Beta Spark', amount: 9900 },
  2: { name: 'Tier 2: The Authority Blast', amount: 14900 },
  3: { name: 'Tier 3: The Elite Takeover', amount: 19900 },
};

export async function POST(req) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return new Response(JSON.stringify({
        error: 'Stripe is not configured. Add STRIPE_SECRET_KEY to .env.local (test mode key from dashboard.stripe.com/test/apikeys), then restart the dev server.',
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { tier, email } = await req.json();
    const tierInfo = TIERS[tier];

    if (!tierInfo) {
      return new Response(JSON.stringify({ error: 'Invalid tier selected' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const origin = new URL(req.url).origin;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: email || undefined,
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `LaunchJet — ${tierInfo.name}` },
          unit_amount: tierInfo.amount,
        },
        quantity: 1,
      }],
      metadata: { tier: String(tier) },
      success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?payment=cancelled`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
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
