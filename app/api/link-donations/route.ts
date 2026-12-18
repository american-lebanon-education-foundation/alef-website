import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import { db } from '@/lib/firebaseAdmin';
import { createFirestoreDonationLedger } from '@/lib/donationLedgerFirestore';
import { linkDonationsFromRequest } from '@/lib/donationReconciliation';

export async function POST(req: Request) {
    let body: unknown = null;
    try {
        body = await req.json();
    } catch {
        body = null;
    }

    try {
        const result = await linkDonationsFromRequest({
            authorization: req.headers.get('authorization'),
            body,
            verifyIdToken: (token) => admin.auth().verifyIdToken(token),
            ledger: createFirestoreDonationLedger(db),
        });
        return NextResponse.json(result.body, { status: result.status });
    } catch (err: unknown) {
        console.error('Error linking donations:', err);
        const message = err instanceof Error ? err.message : 'Link failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
