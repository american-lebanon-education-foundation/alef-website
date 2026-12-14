import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createPortalSessionResponse } from '@/lib/createPortalSession';
import { adminAuth, db } from '@/lib/firebaseAdmin';
import { portalGrantSecret, readPortalGrant } from '@/lib/portalGrant';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Logged in donors send a Firebase ID token. Guest donors send the grant
// issued by /api/portal-verify after the email code matches. A verified
// flag in the body is ignored.

async function readBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

export async function POST(req: Request) {
  try {
    const body = await readBody(req);
    const result = await createPortalSessionResponse({
      authorization: req.headers.get('authorization'),
      portalGrant: req.headers.get('x-portal-grant'),
      origin: req.headers.get('origin'),
      body,
      verifyIdToken: (token) => adminAuth.verifyIdToken(token),
      readGuestGrant: (token) => {
        const secret = portalGrantSecret();
        if (!secret) return null;
        return readPortalGrant(token, secret);
      },
      getUserStripeCustomerId: async (uid) => {
        const userDoc = await db.collection('users').doc(uid).get();
        const value = userDoc.data()?.stripeCustomerId;
        return typeof value === 'string' && value.trim() ? value.trim() : null;
      },
      findStripeCustomerIdByEmail: async (email) => {
        const customers = await stripe.customers.list({ email, limit: 1 });
        return customers.data[0]?.id ?? null;
      },
      stripeCustomerOwnedByOtherUser: async (stripeCustomerId, uid) => {
        const snap = await db.collection('users').where('stripeCustomerId', '==', stripeCustomerId).get();
        if (snap.empty) return false;
        return snap.docs.every((doc) => doc.id !== uid);
      },
      createBillingPortalUrl: async (customerId, returnUrl) => {
        const session = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: returnUrl,
          ...(process.env.STRIPE_PORTAL_CONFIG_ID && {
            configuration: process.env.STRIPE_PORTAL_CONFIG_ID,
          }),
        });
        if (!session.url) {
          throw new Error('Billing portal session did not include a url');
        }
        return session.url;
      },
    });

    return NextResponse.json(result.body, {
      status: result.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err: unknown) {
    console.error('Portal Error:', err);
    const message = err instanceof Error ? err.message : 'Portal session failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
