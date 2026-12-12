import { NextResponse } from 'next/server';
import Stripe from 'stripe';

// Returns only the safe facts the success page needs to report a verified GA4 purchase.
// The browser never sends an amount. The value always comes from Stripe.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const dynamic = 'force-dynamic';

const DONATION_TYPES = ['one-time', 'monthly', 'sponsor'];
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('session_id');
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id)) {
    return NextResponse.json({ paid: false, error: 'bad id' }, { status: 400, headers: NO_STORE });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(id);
    const donationType = session.metadata?.donationType;

    // Count only completed, paid sessions created by our own /api/checkout route.
    if (session.payment_status !== 'paid' || !donationType || !DONATION_TYPES.includes(donationType)) {
      return NextResponse.json({ paid: false }, { headers: NO_STORE });
    }

    return NextResponse.json(
      {
        paid: true,
        value: (session.amount_total ?? 0) / 100,
        currency: (session.currency ?? 'usd').toUpperCase(),
        donationType,
      },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error('checkout-session lookup failed', err);
    return NextResponse.json({ paid: false }, { status: 404, headers: NO_STORE });
  }
}
