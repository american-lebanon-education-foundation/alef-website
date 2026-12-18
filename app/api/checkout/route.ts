import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createCheckoutResponse, type CheckoutSessionInput } from '@/lib/createCheckout';
import { adminAuth, db } from '@/lib/firebaseAdmin';
import { PUBLIC_SERVER_ERROR } from '@/lib/publicError';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// A logged in donor must send a Firebase ID token. Guest checkout does not
// attach a Firebase user.

async function readBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

async function createSession(input: CheckoutSessionInput): Promise<string | null> {
  const isSubscription = input.donationType === 'monthly';

  const session = await stripe.checkout.sessions.create({
    mode: isSubscription ? 'subscription' : 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: input.donationType === 'sponsor'
              ? 'Sponsorship Contribution to ALEF'
              : isSubscription ? 'Monthly Donation to ALEF' : 'One-Time Donation to ALEF',
          },
          unit_amount: Math.round(input.amount * 100),
          ...(isSubscription && {
            recurring: {
              interval: 'month',
            },
          }),
        },
        quantity: 1,
      },
    ],
    success_url: `${input.origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/donate?canceled=true`,
    ...(input.stripeCustomerId
      ? { customer: input.stripeCustomerId }
      : input.email ? { customer_email: input.email } : {}
    ),
    metadata: {
      ...(typeof input.donationType === 'string' ? { donationType: input.donationType } : {}),
      ...(input.firebaseUserId ? { firebaseUserId: input.firebaseUserId } : {}),
    },
  });

  return session.url;
}

export async function POST(req: Request) {
  try {
    const body = await readBody(req);
    const result = await createCheckoutResponse({
      authorization: req.headers.get('authorization'),
      origin: req.headers.get('origin'),
      body,
      verifyIdToken: (token) => adminAuth.verifyIdToken(token),
      getUserStripeCustomerId: async (uid) => {
        const userDoc = await db.collection('users').doc(uid).get();
        const value = userDoc.data()?.stripeCustomerId;
        return typeof value === 'string' && value.trim() ? value.trim() : null;
      },
      createSession,
    });

    return NextResponse.json(result.body, {
      status: result.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err: unknown) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: PUBLIC_SERVER_ERROR }, { status: 500 });
  }
}
