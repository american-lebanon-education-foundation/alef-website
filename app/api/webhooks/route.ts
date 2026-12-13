// app/api/webhooks/route.ts
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import * as admin from 'firebase-admin';
import { db } from '@/lib/firebaseAdmin';
import { createFirestoreDonationLedger } from '@/lib/donationLedgerFirestore';
import { handleDonationWebhookEvent } from '@/lib/donationReconciliation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const sig = headersList.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing Stripe signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid signature';
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 });
  }

  try {
    const outcome = await handleDonationWebhookEvent(event, {
      ledger: createFirestoreDonationLedger(db),
      lookupUserByEmail: (email) => admin.auth().getUserByEmail(email),
      getSubscription: async (subscriptionId) => {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const customer = subscription.customer;
        return {
          metadata: subscription.metadata,
          customer: typeof customer === 'string' ? customer : customer?.id ?? null,
        };
      },
      getCustomer: async (customerId) => {
        const customer = await stripe.customers.retrieve(customerId);
        if (customer.deleted) return null;
        return {
          email: customer.email,
          metadata: customer.metadata,
        };
      },
    });

    if (outcome.contact?.email) {
      await syncGHLContact(outcome.contact.email, outcome.contact.name, outcome.contact.phone);
    }
  } catch (error) {
    console.error('Webhook handler failed:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function syncGHLContact(email?: string | null, name?: string | null, phone?: string | null) {
  if (!email) return;

  const ghlApiKey = process.env.GHL_API_KEY;
  const ghlLocationId = process.env.GHL_LOCATION_ID;

  if (!ghlApiKey || !ghlLocationId) {
    console.error('GHL credentials not found.');
    return;
  }

  let firstName = '';
  let lastName = '';
  if (name) {
    const parts = name.split(' ');
    firstName = parts[0] || '';
    lastName = parts.slice(1).join(' ') || '';
  }

  try {
    const ghlBody: Record<string, string> = {
      email,
      locationId: ghlLocationId,
    };
    if (firstName) ghlBody.firstName = firstName;
    if (lastName) ghlBody.lastName = lastName;
    if (phone) ghlBody.phone = phone;

    const ghlResponse = await fetch('https://services.leadconnectorhq.com/contacts/upsert', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ghlApiKey}`,
        'Version': '2021-07-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ghlBody),
    });

    if (!ghlResponse.ok) {
      console.error('GHL API Error:', ghlResponse.status, await ghlResponse.text());
      return;
    }

    const ghlData = await ghlResponse.json() as { contact?: { id?: string } };
    const contactId = ghlData?.contact?.id;

    if (contactId) {
      await fetch(`https://services.leadconnectorhq.com/contacts/${contactId}/tags`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ghlApiKey}`,
          'Version': '2021-07-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tags: ['alef donors']
        }),
      });
    }
  } catch (err) {
    console.error('Error updating GHL contact:', err);
  }
}
