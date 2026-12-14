import { NextResponse } from 'next/server';
import { applyDonationLinkWrites } from '@/lib/applyDonationLinkWrites';
import { adminAuth, db } from '@/lib/firebaseAdmin';
import { linkDonationsResponse, type StoredDonation } from '@/lib/linkDonations';

// The uid and email come from the verified Firebase ID token.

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
    const result = await linkDonationsResponse({
      authorization: req.headers.get('authorization'),
      body,
      verifyIdToken: (token) => adminAuth.verifyIdToken(token),
      findAnonymousDonations: async (email) => {
        const anonymousDonations = await db
          .collection('donations')
          .where('email', '==', email)
          .where('userId', '==', 'anonymous')
          .get();

        return anonymousDonations.docs.map((doc) => {
          const data = doc.data();
          const date = data.date as StoredDonation['date'];
          return {
            id: doc.id,
            amount: typeof data.amount === 'number' ? data.amount : undefined,
            date: date && typeof date.toDate === 'function' ? date : undefined,
            donationType: typeof data.donationType === 'string' ? data.donationType : undefined,
            stripeSessionId: typeof data.stripeSessionId === 'string' ? data.stripeSessionId : undefined,
            stripeCustomerId: typeof data.stripeCustomerId === 'string' ? data.stripeCustomerId : undefined,
          };
        });
      },
    });

    if (result.plan) {
      await applyDonationLinkWrites(result.plan);
    }

    return NextResponse.json(result.body, {
      status: result.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err: unknown) {
    console.error('Error linking donations:', err);
    const message = err instanceof Error ? err.message : 'Error linking donations';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
