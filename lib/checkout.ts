import { extractBearerToken, type VerifiedIdToken } from "./donationLinking";
import { absoluteSiteUrl, type SiteUrlEnv } from "./siteUrl";

export const MIN_DONATION_AMOUNT = 1;
export const MAX_DONATION_AMOUNT = 1_000_000;

export type CheckoutUserData = {
  stripeCustomerId?: string | null;
};

export type CheckoutSessionInput = {
  amount: number;
  donationType: unknown;
  uid: string | null;
  email: string | null;
  stripeCustomerId: string | null;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutResult = {
  status: number;
  body: { url: string } | { error: string };
};

export type CreateCheckoutDeps = {
  authorization: string | null;
  body: unknown;
  origin: string | null;
  env?: SiteUrlEnv;
  verifyIdToken: (token: string) => Promise<VerifiedIdToken>;
  getUserData: (uid: string) => Promise<CheckoutUserData | null>;
  createCheckoutUrl: (input: CheckoutSessionInput) => Promise<string | null>;
};

export function isValidDonationAmount(amount: unknown): amount is number {
  return (
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    amount >= MIN_DONATION_AMOUNT &&
    amount <= MAX_DONATION_AMOUNT
  );
}

function readBodyRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

function guestEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim();
  return email || null;
}

export async function createCheckoutFromRequest(input: CreateCheckoutDeps): Promise<CheckoutResult> {
  const body = readBodyRecord(input.body);
  const amount = body.amount;

  if (!isValidDonationAmount(amount)) {
    return {
      status: 400,
      body: { error: "Donation amount must be a number between $1 and $1,000,000." },
    };
  }

  let uid: string | null = null;
  let email: string | null = null;

  if (input.authorization) {
    const bearer = extractBearerToken(input.authorization);
    if (!bearer) {
      return { status: 401, body: { error: "Invalid authorization token." } };
    }
    let decoded: VerifiedIdToken;
    try {
      decoded = await input.verifyIdToken(bearer);
    } catch {
      return { status: 401, body: { error: "Invalid authorization token." } };
    }
    const tokenUid = decoded.uid?.trim();
    if (!tokenUid) {
      return { status: 401, body: { error: "Invalid authorization token." } };
    }
    uid = tokenUid;
    email = typeof decoded.email === "string" && decoded.email.trim() ? decoded.email.trim() : null;
  } else {
    email = guestEmail(body.userEmail);
  }

  let stripeCustomerId: string | null = null;
  if (uid) {
    const userData = await input.getUserData(uid);
    const stored = userData?.stripeCustomerId;
    stripeCustomerId = typeof stored === "string" && stored.trim() ? stored.trim() : null;
  }

  const successUrl = `${absoluteSiteUrl("/donate/success", {
    origin: input.origin,
    env: input.env,
  })}?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = absoluteSiteUrl("/donate?canceled=true", {
    origin: input.origin,
    env: input.env,
  });

  const url = await input.createCheckoutUrl({
    amount,
    donationType: body.donationType,
    uid,
    email,
    stripeCustomerId,
    successUrl,
    cancelUrl,
  });

  if (!url) {
    return { status: 500, body: { error: "Unable to start checkout." } };
  }

  return { status: 200, body: { url } };
}
