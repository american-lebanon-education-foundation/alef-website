import assert from "node:assert/strict";
import test from "node:test";
import { createPortalSessionFromRequest } from "./createPortalSession";
import { signPortalGrantToken } from "./portalGrantToken";
import type { VerifiedIdToken } from "./donationLinking";

const SECRET = "portal-grant-secret";

function unusedLookups() {
  const calls = { user: 0, email: 0, portal: 0 };
  return {
    calls,
    getUserStripeCustomerId: async () => {
      calls.user += 1;
      return "cus_user";
    },
    findStripeCustomerIdByEmail: async () => {
      calls.email += 1;
      return "cus_email";
    },
    createPortalUrl: async () => {
      calls.portal += 1;
      return "https://billing.stripe.com/session";
    },
  };
}

test("rejects spoofed body identity before Stripe or Firestore lookups", async () => {
  const lookups = unusedLookups();
  const result = await createPortalSessionFromRequest({
    authorization: null,
    body: { userId: "attacker", email: "donor@example.com", verified: true },
    origin: "https://usalef.org",
    verifyIdToken: async () => {
      throw new Error("should not verify");
    },
    grantSecret: SECRET,
    ...lookups,
  });

  assert.equal(result.status, 401);
  assert.equal(lookups.calls.user, 0);
  assert.equal(lookups.calls.email, 0);
  assert.equal(lookups.calls.portal, 0);
});

test("uses uid and email from a verified Firebase token", async () => {
  const seen: string[] = [];
  const result = await createPortalSessionFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "spoofed", email: "other@example.com", verified: true },
    origin: "https://usalef.org",
    verifyIdToken: async (token): Promise<VerifiedIdToken> => {
      assert.equal(token, "good-token");
      return { uid: "user_verified", email: "Donor@Example.COM", email_verified: true };
    },
    grantSecret: SECRET,
    getUserStripeCustomerId: async (uid) => {
      seen.push(uid);
      return "cus_from_user";
    },
    findStripeCustomerIdByEmail: async (email) => {
      seen.push(email);
      return "cus_from_email";
    },
    createPortalUrl: async (customerId, returnUrl) => {
      seen.push(customerId, returnUrl);
      return "https://billing.stripe.com/session";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://billing.stripe.com/session" });
  assert.deepEqual(seen, ["user_verified", "cus_from_user", "https://usalef.org/profile"]);
});

test("opens a guest portal only with a valid signed grant token", async () => {
  const now = 1_700_000_000_000;
  const token = signPortalGrantToken({
    email: "donor@example.com",
    secret: SECRET,
    now,
    nonce: "abcdefghijklmnop",
  });
  const seen: string[] = [];
  const result = await createPortalSessionFromRequest({
    authorization: null,
    body: {
      email: "attacker@example.com",
      verified: true,
      portalGrantToken: token,
    },
    origin: "https://usalef.org",
    verifyIdToken: async () => {
      throw new Error("guest flow");
    },
    grantSecret: SECRET,
    now,
    getUserStripeCustomerId: async () => {
      throw new Error("guest flow should not read users");
    },
    findStripeCustomerIdByEmail: async (email) => {
      seen.push(email);
      return "cus_guest";
    },
    createPortalUrl: async (customerId, returnUrl) => {
      seen.push(customerId, returnUrl);
      return "https://billing.stripe.com/guest";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(seen, [
    "donor@example.com",
    "cus_guest",
    "https://usalef.org/donate",
  ]);
});

test("rejects a malformed Authorization header before lookups", async () => {
  const lookups = unusedLookups();
  const result = await createPortalSessionFromRequest({
    authorization: "Token not-a-bearer",
    body: { verified: true, email: "donor@example.com" },
    origin: "https://usalef.org",
    verifyIdToken: async () => {
      throw new Error("should not verify");
    },
    grantSecret: SECRET,
    ...lookups,
  });
  assert.equal(result.status, 401);
  assert.equal(lookups.calls.user, 0);
  assert.equal(lookups.calls.email, 0);
  assert.equal(lookups.calls.portal, 0);
});

test("rejects unverified Firebase users without a stored customer before email lookup", async () => {
  const calls = { user: 0, email: 0, portal: 0 };
  const result = await createPortalSessionFromRequest({
    authorization: "Bearer unverified-token",
    body: { email: "donor@example.com", verified: true },
    origin: "https://usalef.org",
    verifyIdToken: async (): Promise<VerifiedIdToken> => ({
      uid: "user_unverified",
      email: "donor@example.com",
      email_verified: false,
    }),
    grantSecret: SECRET,
    getUserStripeCustomerId: async (uid) => {
      calls.user += 1;
      assert.equal(uid, "user_unverified");
      return null;
    },
    findStripeCustomerIdByEmail: async () => {
      calls.email += 1;
      throw new Error("unverified users must not look up Stripe customers by email");
    },
    createPortalUrl: async () => {
      calls.portal += 1;
      return "https://billing.stripe.com/session";
    },
  });

  assert.equal(result.status, 403);
  assert.equal(calls.user, 1);
  assert.equal(calls.email, 0);
  assert.equal(calls.portal, 0);
});

test("lets a verified Firebase user without a stored customer resolve by email", async () => {
  const seen: string[] = [];
  const result = await createPortalSessionFromRequest({
    authorization: "Bearer verified-token",
    body: { email: "attacker@example.com", verified: true },
    origin: "https://usalef.org",
    verifyIdToken: async (): Promise<VerifiedIdToken> => ({
      uid: "user_verified",
      email: "Donor@Example.COM",
      email_verified: true,
    }),
    grantSecret: SECRET,
    getUserStripeCustomerId: async (uid) => {
      seen.push(uid);
      return null;
    },
    findStripeCustomerIdByEmail: async (email) => {
      seen.push(email);
      return "cus_from_email";
    },
    createPortalUrl: async (customerId, returnUrl) => {
      seen.push(customerId, returnUrl);
      return "https://billing.stripe.com/verified";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://billing.stripe.com/verified" });
  assert.deepEqual(seen, [
    "user_verified",
    "donor@example.com",
    "cus_from_email",
    "https://usalef.org/profile",
  ]);
});

test("lets an unverified Firebase user open a portal for their own stored customer", async () => {
  const seen: string[] = [];
  const result = await createPortalSessionFromRequest({
    authorization: "Bearer unverified-token",
    body: {},
    origin: "https://usalef.org",
    verifyIdToken: async (): Promise<VerifiedIdToken> => ({
      uid: "user_unverified",
      email: "donor@example.com",
      email_verified: false,
    }),
    grantSecret: SECRET,
    getUserStripeCustomerId: async (uid) => {
      seen.push(uid);
      return "cus_own";
    },
    findStripeCustomerIdByEmail: async () => {
      throw new Error("stored customer should not fall back to email lookup");
    },
    createPortalUrl: async (customerId, returnUrl) => {
      seen.push(customerId, returnUrl);
      return "https://billing.stripe.com/own";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(seen, [
    "user_unverified",
    "cus_own",
    "https://usalef.org/profile",
  ]);
});

test("builds an absolute portal return URL when Origin is omitted or untrusted", async () => {
  const seen: string[] = [];
  const omitted = await createPortalSessionFromRequest({
    authorization: "Bearer good-token",
    body: {},
    origin: null,
    env: { NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://www.usalef.org" },
    verifyIdToken: async (): Promise<VerifiedIdToken> => ({
      uid: "user_verified",
      email: "donor@example.com",
      email_verified: true,
    }),
    grantSecret: SECRET,
    getUserStripeCustomerId: async () => "cus_from_user",
    findStripeCustomerIdByEmail: async () => "cus_from_email",
    createPortalUrl: async (_customerId, returnUrl) => {
      seen.push(returnUrl);
      return "https://billing.stripe.com/session";
    },
  });
  assert.equal(omitted.status, 200);

  const untrusted = await createPortalSessionFromRequest({
    authorization: "Bearer good-token",
    body: {},
    origin: "https://evil.example",
    env: { NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://www.usalef.org" },
    verifyIdToken: async (): Promise<VerifiedIdToken> => ({
      uid: "user_verified",
      email: "donor@example.com",
      email_verified: true,
    }),
    grantSecret: SECRET,
    getUserStripeCustomerId: async () => "cus_from_user",
    findStripeCustomerIdByEmail: async () => "cus_from_email",
    createPortalUrl: async (_customerId, returnUrl) => {
      seen.push(returnUrl);
      return "https://billing.stripe.com/session";
    },
  });
  assert.equal(untrusted.status, 200);
  assert.deepEqual(seen, [
    "https://www.usalef.org/profile",
    "https://www.usalef.org/profile",
  ]);
  assert.equal(seen.every((url) => url.startsWith("https://")), true);
});

test("rejects invalid Firebase tokens and expired guest grants before lookups", async () => {
  const lookups = unusedLookups();
  const invalidToken = await createPortalSessionFromRequest({
    authorization: "Bearer bad",
    body: { verified: true, email: "donor@example.com" },
    origin: "https://usalef.org",
    verifyIdToken: async () => {
      throw new Error("invalid");
    },
    grantSecret: SECRET,
    ...lookups,
  });
  assert.equal(invalidToken.status, 401);

  const now = 1_700_000_000_000;
  const expired = signPortalGrantToken({
    email: "donor@example.com",
    secret: SECRET,
    now,
    nonce: "abcdefghijklmnop",
  });
  const expiredResult = await createPortalSessionFromRequest({
    authorization: null,
    body: { portalGrantToken: expired, verified: true },
    origin: "https://usalef.org",
    verifyIdToken: async () => {
      throw new Error("guest flow");
    },
    grantSecret: SECRET,
    now: now + 16 * 60 * 1000,
    ...lookups,
  });
  assert.equal(expiredResult.status, 401);
  assert.equal(lookups.calls.user, 0);
  assert.equal(lookups.calls.email, 0);
  assert.equal(lookups.calls.portal, 0);
});
