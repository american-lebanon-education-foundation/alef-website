import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import Stripe from 'stripe';
import * as admin from 'firebase-admin';
import { db } from '@/lib/firebaseAdmin';
import { createPortalGrant, portalGrantSecret } from '@/lib/portalGrant';
import {
    decidePortalSend,
    decidePortalVerify,
    generatePortalCode,
    portalVerificationDocId,
    readCodeRecord,
    type CodeRecord,
    type PortalDecision,
} from '@/lib/portalVerification';
import { PUBLIC_SERVER_ERROR } from '@/lib/publicError';

const resend = new Resend(process.env.RESEND_API_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

function storedCodeRecord(record: CodeRecord) {
    return {
        codeHash: record.codeHash,
        attempts: record.attempts,
        lastSentAt: record.lastSentAt,
        expiresAt: admin.firestore.Timestamp.fromMillis(record.expiresAt),
        lockedUntil: typeof record.lockedUntil === 'number'
            ? admin.firestore.Timestamp.fromMillis(record.lockedUntil)
            : null,
    };
}

async function donorHasStripeCustomer(email: string): Promise<boolean> {
    const customers = await stripe.customers.list({ email, limit: 1 });
    return customers.data.length > 0;
}

async function sendCodeEmail(email: string, verificationCode: string): Promise<void> {
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'ALEF <noreply@usalef.org>';
    await resend.emails.send({
        from: fromEmail,
        to: email,
        subject: 'Your ALEF Verification Code',
        html: `
          <div style="font-family: 'Arial', sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="font-size: 24px; color: #1a1a1a; margin: 0;">ALEF</h1>
              <p style="color: #666; font-size: 14px; margin-top: 5px;">Billing Portal Verification</p>
            </div>
            <div style="background: #f8f9fa; border-radius: 12px; padding: 30px; text-align: center; border: 1px solid #e9ecef;">
              <p style="color: #333; font-size: 16px; margin: 0 0 20px 0;">Your verification code is:</p>
              <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1a1a1a; padding: 15px; background: white; border-radius: 8px; border: 2px dashed #dee2e6; display: inline-block; min-width: 200px;">
                ${verificationCode}
              </div>
              <p style="color: #999; font-size: 13px; margin-top: 20px; margin-bottom: 0;">This code expires in 10 minutes.</p>
            </div>
            <p style="color: #999; font-size: 12px; text-align: center; margin-top: 20px;">
              If you didn't request this code, you can safely ignore this email.
            </p>
          </div>
        `,
    });
}

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        const record = body && typeof body === 'object' && !Array.isArray(body)
            ? body as Record<string, unknown>
            : {};
        const email = typeof record.email === 'string' ? record.email : '';
        const action = record.action;
        const code = typeof record.code === 'string' ? record.code : '';

        if (!email.includes('@')) {
            return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
        }

        const normalizedEmail = email.toLowerCase().trim();
        if (action !== 'send' && action !== 'verify') {
            return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
        }

        const secret = portalGrantSecret();
        if (!secret) {
            console.error('Portal grant secret is not configured');
            return NextResponse.json({ error: PUBLIC_SERVER_ERROR }, { status: 500 });
        }

        const donor = action === 'send' ? await donorHasStripeCustomer(normalizedEmail) : false;
        const nextCode = generatePortalCode();
        const ref = db.collection('portalVerificationCodes').doc(portalVerificationDocId(normalizedEmail));
        const decision: PortalDecision = await db.runTransaction(async (tx) => {
            const snap = await tx.get(ref);
            const existing = snap.exists ? readCodeRecord(snap.data()) : null;
            const now = Date.now();
            const next = action === 'send'
                ? decidePortalSend({ now, isDonor: donor, existing, secret, nextCode })
                : decidePortalVerify({ now, existing, secret, submittedCode: code });
            if (next.remove) tx.delete(ref);
            else if (next.write) tx.set(ref, storedCodeRecord(next.write));
            return next;
        });

        if (decision.deliverCode) {
            await sendCodeEmail(normalizedEmail, decision.deliverCode);
        }

        if (decision.status === 200 && action === 'verify') {
            return NextResponse.json(
                {
                    verified: true,
                    portalGrant: createPortalGrant(normalizedEmail, secret),
                },
                { headers: { 'Cache-Control': 'no-store' } },
            );
        }

        return NextResponse.json(decision.body, {
            status: decision.status,
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (err: unknown) {
        console.error('Portal verify error:', err);
        return NextResponse.json({ error: PUBLIC_SERVER_ERROR }, { status: 500 });
    }
}
