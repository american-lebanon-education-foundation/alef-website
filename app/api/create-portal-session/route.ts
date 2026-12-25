import { NextResponse } from "next/server";
import Stripe from "stripe";
import { adminAuth, db } from "@/lib/firebaseAdmin";
import { createPortalSessionFromRequest } from "@/lib/createPortalSession";
import { portalGrantSecret } from "@/lib/portalGrantToken";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    let body: unknown = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const result = await createPortalSessionFromRequest({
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
      grantSecret: portalGrantSecret(),
      getUserStripeCustomerId: async (uid) => {
        const userDoc = await db.collection("users").doc(uid).get();
        const stripeCustomerId = userDoc.data()?.stripeCustomerId;
        return typeof stripeCustomerId === "string" && stripeCustomerId
          ? stripeCustomerId
          : null;
      },
      findStripeCustomerIdByEmail: async (email) => {
        const customers = await stripe.customers.list({
          email,
          limit: 1,
        });
        return customers.data[0]?.id ?? null;
      },
      createPortalUrl: async (customerId, returnUrl) => {
        const session = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: returnUrl,
          ...(process.env.STRIPE_PORTAL_CONFIG_ID && {
            configuration: process.env.STRIPE_PORTAL_CONFIG_ID,
          }),
        });
        return session.url;
      },
    });

    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err: unknown) {
    console.error("Portal Error:", err);
    return NextResponse.json({ error: "Unable to open the billing portal." }, { status: 500 });
  }
}
