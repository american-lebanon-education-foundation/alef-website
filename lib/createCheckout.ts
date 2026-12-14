import type { ApiResult } from "./createPortalSession";
import { resolveCheckoutCaller, type IdTokenClaims } from "./donorAuth";
import { resolveSiteOrigin, type SiteOriginEnv } from "./siteOrigin";

export const MIN_DONATION_ERROR = "Minimum donation amount is $1.";

export type CheckoutSessionInput = {
  amount: number;
  donationType: unknown;
  origin: string | null;
  firebaseUserId: string | null;
  email: string | null;
  stripeCustomerId: string | null;
};

function asRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

function readAmount(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export async function createCheckoutResponse(options: {
  authorization: string | null;
  origin: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<IdTokenClaims>;
  getUserStripeCustomerId: (uid: string) => Promise<string | null>;
  createSession: (input: CheckoutSessionInput) => Promise<string | null>;
  siteEnv?: SiteOriginEnv;
}): Promise<ApiResult> {
  const caller = await resolveCheckoutCaller({
    authorization: options.authorization,
    body: options.body,
    verifyIdToken: options.verifyIdToken,
  });

  if (!caller.ok) {
    return { status: caller.status, body: { error: caller.error } };
  }

  const record = asRecord(options.body);
  const amount = readAmount(record.amount);
  if (amount === null || amount < 1) {
    return { status: 400, body: { error: MIN_DONATION_ERROR } };
  }

  let firebaseUserId: string | null = null;
  let email: string | null = null;
  let stripeCustomerId: string | null = null;

  if (!caller.anonymous) {
    firebaseUserId = caller.uid;
    email = caller.email;
    stripeCustomerId = await options.getUserStripeCustomerId(caller.uid);
  }

  const url = await options.createSession({
    amount,
    donationType: record.donationType,
    origin: resolveSiteOrigin(options.origin, options.siteEnv),
    firebaseUserId,
    email,
    stripeCustomerId,
  });

  return { status: 200, body: { url } };
}
