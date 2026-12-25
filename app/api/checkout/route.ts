import { NextResponse } from "next/server";
import Stripe from "stripe";

import { createCheckoutFromRequest } from "@/lib/checkout";
import { adminAuth, db } from "@/lib/firebaseAdmin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    let body: unknown = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const result = await createCheckoutFromRequest({
      authorization: req.headers.get("authorization"),
      body,
      origin: req.headers.get("origin"),
      env: process.env,
      verifyIdToken: async (token) => {
        const decoded = await adminAuth.verifyIdToken(token);
        return {
          uid: decoded.uid,
          email: decoded.email,
          email_verified: decoded.email_verified === true,
        };
      },
      getUserData: async (uid) => {
        const userDoc = await db.collection("users").doc(uid).get();
        return userDoc.exists ? (userDoc.data() ?? null) : null;
      },
      createCheckoutUrl: async (input) => {
        const isSubscription = input.donationType === "monthly";
        const session = await stripe.checkout.sessions.create({
          mode: isSubscription ? "subscription" : "payment",
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name:
                    input.donationType === "sponsor"
                      ? "Sponsorship Contribution to ALEF"
                      : isSubscription
                        ? "Monthly Donation to ALEF"
                        : "One-Time Donation to ALEF",
                },
                unit_amount: Math.round(input.amount * 100),
                ...(isSubscription && {
                  recurring: {
                    interval: "month",
                  },
                }),
              },
              quantity: 1,
            },
          ],
          success_url: input.successUrl,
          cancel_url: input.cancelUrl,
          ...(input.stripeCustomerId
            ? { customer: input.stripeCustomerId }
            : input.email
              ? { customer_email: input.email }
              : {}),
          metadata: {
            donationType: typeof input.donationType === "string" ? input.donationType : "",
            ...(input.uid && { firebaseUserId: input.uid }),
          },
        });
        return session.url;
      },
    });

    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err: unknown) {
    console.error(err);
    return NextResponse.json({ error: "Unable to start checkout." }, { status: 500 });
  }
}
