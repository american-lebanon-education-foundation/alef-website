import { NextResponse } from 'next/server';
import { adminAuth, db } from '@/lib/firebaseAdmin';
import { linkDonationsFromRequest } from '@/lib/donationLinking';
import { createFirestoreDonationStore } from '@/lib/donationLinkingFirestore';

export async function POST(req: Request) {
    try {
        const result = await linkDonationsFromRequest({
            authorization: req.headers.get('authorization'),
            verifyIdToken: (token) => adminAuth.verifyIdToken(token),
            store: createFirestoreDonationStore(db),
        });

        return NextResponse.json(result.body, {
            status: result.status,
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (err: unknown) {
        console.error('Error linking donations:', err);
        return NextResponse.json({ error: 'Unable to link donations.' }, { status: 500 });
    }
}
