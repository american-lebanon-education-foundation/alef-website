import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import * as admin from 'firebase-admin';

import { db } from '@/lib/firebaseAdmin';
import { planCheckoutSession } from '@/lib/donationReconciliation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }

  try {
    const plan = await planCheckoutSession({
      authorization: req.headers.get('authorization'),
      body,
      origin: req.headers.get('origin'),
      verifyIdToken: (token) => admin.auth().verifyIdToken(token),
      loadStripeCustomerId: async (userId) => {
        const snap = await db.collection('users').doc(userId).get();
        if (!snap.exists) return null;
        const value = snap.data()?.stripeCustomerId;
        return typeof value === 'string' && value.trim() ? value.trim() : null;
      },
    });

    if (!plan.params) {
      return NextResponse.json({ error: plan.error }, { status: plan.status });
    }

    const session = await stripe.checkout.sessions.create(
      plan.params as Stripe.Checkout.SessionCreateParams,
    );

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    console.error(err);
    const message = err instanceof Error ? err.message : 'Checkout failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
