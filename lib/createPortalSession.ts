import { extractBearerToken, type VerifiedIdToken } from "./donationLinking";
import {
  normalizePortalEmail,
  portalGrantSecret,
  verifyPortalGrantToken,
} from "./portalGrantToken";
import { absoluteSiteUrl, type SiteUrlEnv } from "./siteUrl";

export type PortalIdentity =
  | { kind: "user"; uid: string; email: string; emailVerified: boolean }
  | { kind: "guest"; email: string };

export type PortalSessionResult = {
  status: number;
  body: { url: string } | { error: string };
};

export type CreatePortalSessionDeps = {
  authorization: string | null;
  body: unknown;
  origin: string | null;
  env?: SiteUrlEnv;
  verifyIdToken: (token: string) => Promise<VerifiedIdToken>;
  grantSecret?: string | null;
  getUserStripeCustomerId: (uid: string) => Promise<string | null>;
  findStripeCustomerIdByEmail: (email: string) => Promise<string | null>;
  createPortalUrl: (customerId: string, returnUrl: string) => Promise<string>;
  now?: number;
};

function readBodyRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

export async function resolvePortalIdentity(input: {
  authorization: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<VerifiedIdToken>;
  grantSecret?: string | null;
  now?: number;
}): Promise<
  | { ok: true; identity: PortalIdentity }
  | { ok: false; status: 401; error: string }
> {
  if (input.authorization) {
    const bearer = extractBearerToken(input.authorization);
    if (!bearer) {
      return { ok: false, status: 401, error: "Invalid authorization token." };
    }
    let decoded: VerifiedIdToken;
    try {
      decoded = await input.verifyIdToken(bearer);
    } catch {
      return { ok: false, status: 401, error: "Invalid authorization token." };
    }
    const uid = decoded.uid?.trim();
    if (!uid) {
      return { ok: false, status: 401, error: "Invalid authorization token." };
    }
    const email = normalizePortalEmail(decoded.email) ?? "";
    const emailVerified = decoded.email_verified === true;
    return { ok: true, identity: { kind: "user", uid, email, emailVerified } };
  }

  const body = readBodyRecord(input.body);
  const secret = input.grantSecret === undefined ? portalGrantSecret() : input.grantSecret;
  const grant = verifyPortalGrantToken(body.portalGrantToken, secret, input.now ?? Date.now());
  if (!grant.ok) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  return { ok: true, identity: { kind: "guest", email: grant.payload.email } };
}

export async function createPortalSessionFromRequest(
  input: CreatePortalSessionDeps,
): Promise<PortalSessionResult> {
  const resolved = await resolvePortalIdentity({
    authorization: input.authorization,
    body: input.body,
    verifyIdToken: input.verifyIdToken,
    grantSecret: input.grantSecret,
    now: input.now,
  });

  if (!resolved.ok) {
    return { status: resolved.status, body: { error: resolved.error } };
  }

  const identity = resolved.identity;
  let stripeCustomerId: string | null = null;

  if (identity.kind === "user") {
    stripeCustomerId = await input.getUserStripeCustomerId(identity.uid);
    if (!stripeCustomerId) {
      if (identity.emailVerified !== true) {
        return {
          status: 403,
          body: { error: "Email verification required." },
        };
      }
      if (identity.email) {
        stripeCustomerId = await input.findStripeCustomerIdByEmail(identity.email);
      }
    }
  } else {
    stripeCustomerId = await input.findStripeCustomerIdByEmail(identity.email);
  }

  if (!stripeCustomerId) {
    return {
      status: 404,
      body: {
        error:
          "No subscription history found. Please make sure you entered the email used during donation.",
      },
    };
  }

  const returnUrl = absoluteSiteUrl(identity.kind === "user" ? "/profile" : "/donate", {
    origin: input.origin,
    env: input.env,
  });
  const url = await input.createPortalUrl(stripeCustomerId, returnUrl);
  return { status: 200, body: { url } };
}
