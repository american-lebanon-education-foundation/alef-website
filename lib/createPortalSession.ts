import { AUTH_FORBIDDEN, requirePortalCaller, type IdTokenClaims } from "./donorAuth";
import { resolveSiteOrigin, type SiteOriginEnv } from "./siteOrigin";

export const PORTAL_NOT_FOUND =
  "No subscription history found. Please make sure you entered the email used during donation.";

export type ApiResult = { status: number; body: Record<string, unknown> };

export async function createPortalSessionResponse(options: {
  authorization: string | null;
  portalGrant: string | null;
  origin: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<IdTokenClaims>;
  readGuestGrant: (token: string) => { email: string } | null;
  getUserStripeCustomerId: (uid: string) => Promise<string | null>;
  findStripeCustomerIdByEmail: (email: string) => Promise<string | null>;
  stripeCustomerOwnedByOtherUser: (stripeCustomerId: string, uid: string) => Promise<boolean>;
  createBillingPortalUrl: (customerId: string, returnUrl: string) => Promise<string>;
  siteEnv?: SiteOriginEnv;
}): Promise<ApiResult> {
  const caller = await requirePortalCaller({
    authorization: options.authorization,
    portalGrant: options.portalGrant,
    body: options.body,
    verifyIdToken: options.verifyIdToken,
    readGuestGrant: options.readGuestGrant,
  });

  if (!caller.ok) {
    return { status: caller.status, body: { error: caller.error } };
  }

  let stripeCustomerId: string | null = null;
  if (!caller.guest) {
    stripeCustomerId = await options.getUserStripeCustomerId(caller.uid);
  }

  if (!stripeCustomerId && !caller.guest && caller.unverifiedEmail) {
    return { status: 403, body: { error: AUTH_FORBIDDEN } };
  }

  if (!stripeCustomerId && caller.email) {
    stripeCustomerId = await options.findStripeCustomerIdByEmail(caller.email);
  }

  if (!stripeCustomerId) {
    return { status: 404, body: { error: PORTAL_NOT_FOUND } };
  }

  if (!caller.guest) {
    const ownedByOther = await options.stripeCustomerOwnedByOtherUser(
      stripeCustomerId,
      caller.uid,
    );
    if (ownedByOther) {
      return { status: 403, body: { error: AUTH_FORBIDDEN } };
    }
  }

  const returnUrl = `${resolveSiteOrigin(options.origin, options.siteEnv)}/${caller.guest ? "donate" : "profile"}`;
  const url = await options.createBillingPortalUrl(stripeCustomerId, returnUrl);
  return { status: 200, body: { url } };
}
