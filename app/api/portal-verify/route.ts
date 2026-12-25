import { NextResponse } from "next/server";
import { Resend } from "resend";
import Stripe from "stripe";
import { portalGrantSecret, signPortalGrantToken } from "@/lib/portalGrantToken";
import {
  consumeVerificationCode,
  evaluateSendCode,
  generatePortalVerificationCode,
  portalVerificationStore,
  storeIssuedCode,
} from "@/lib/portalVerification";

const resend = new Resend(process.env.RESEND_API_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = body?.email;
    const code = body?.code;
    const action = body?.action;

    if (typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // ==================== SEND CODE ====================
    if (action === "send") {
      const sendDecision = evaluateSendCode(portalVerificationStore, normalizedEmail);
      if (!sendDecision.ok) {
        return NextResponse.json({ error: sendDecision.error }, { status: sendDecision.status });
      }

      // 1. First verify this email exists as a Stripe customer
      const customers = await stripe.customers.list({
        email: normalizedEmail,
        limit: 1,
      });

      if (customers.data.length === 0) {
        return NextResponse.json(
          { error: "No donation history found for this email.", errorType: "not_found" },
          { status: 404 },
        );
      }

      // 2. Generate and store the code (expires in 10 minutes)
      const verificationCode = generatePortalVerificationCode();
      storeIssuedCode(portalVerificationStore, normalizedEmail, verificationCode);

      // 3. Send the code via email
      const fromEmail = process.env.RESEND_FROM_EMAIL || "ALEF <noreply@usalef.org>";

      await resend.emails.send({
        from: fromEmail,
        to: normalizedEmail,
        subject: "Your ALEF Verification Code",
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

      return NextResponse.json({ success: true, message: "Verification code sent." });
    }

    // ==================== VERIFY CODE ====================
    if (action === "verify") {
      const secret = portalGrantSecret();
      if (!secret) {
        return NextResponse.json(
          { error: "Unable to complete verification." },
          { status: 500 },
        );
      }

      const verified = consumeVerificationCode(portalVerificationStore, normalizedEmail, code);
      if (!verified.ok) {
        return NextResponse.json({ error: verified.error }, { status: verified.status });
      }

      const portalGrantToken = signPortalGrantToken({
        email: verified.email,
        secret,
      });

      return NextResponse.json({ verified: true, portalGrantToken });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err: unknown) {
    console.error("Portal verify error:", err);
    return NextResponse.json({ error: "Unable to verify email." }, { status: 500 });
  }
}
