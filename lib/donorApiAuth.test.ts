import assert from "node:assert/strict";
import test from "node:test";
import { createCheckoutResponse } from "./createCheckout";
import { createPortalSessionResponse, PORTAL_NOT_FOUND } from "./createPortalSession";
import {
  AUTH_FORBIDDEN,
  AUTH_INVALID,
  AUTH_REQUIRED,
  type IdTokenClaims,
} from "./donorAuth";
import { linkDonationsResponse, planDonationLink, type StoredDonation } from "./linkDonations";
import { createPortalGrant, portalGrantSecretFrom, readPortalGrant, selectPortalGrantSecret } from "./portalGrant";

const SECRET = "test-grant-secret";
const ORIGIN = "https://usalef.org";

function claimsFor(token: string): IdTokenClaims {
  if (token === "token-donor") {
    return { uid: "user-1", email: "Donor@Example.com", email_verified: true };
  }
  if (token === "token-no-email") return { uid: "user-2" };
  if (token === "token-unverified") {
    return { uid: "user-3", email: "donor@example.com", email_verified: false };
  }
  if (token === "token-missing-verified-flag") return { uid: "user-4", email: "donor@example.com" };
  if (token === "token-empty") return { uid: "" };
  throw new Error("invalid token");
}

function unused<T>(name: string): () => Promise<T> {
  return async () => {
    throw new Error(`${name} should not be called`);
  };
}

test("portal grant secret trims the firebase private key and rejects blanks", () => {
  assert.equal(portalGrantSecretFrom(undefined), null);
  assert.equal(portalGrantSecretFrom(""), null);
  assert.equal(portalGrantSecretFrom("   "), null);
  assert.equal(portalGrantSecretFrom("line1\\nline2"), "line1\nline2");
});

test("portal grant secret prefers PORTAL_GRANT_SECRET and falls back only when it is unset", () => {
  assert.equal(selectPortalGrantSecret("dedicated-secret", "fallback-secret"), "dedicated-secret");
  assert.equal(selectPortalGrantSecret("  ", "fallback-secret"), "fallback-secret");
  assert.equal(selectPortalGrantSecret(undefined, "fallback-secret"), "fallback-secret");
  assert.equal(selectPortalGrantSecret(undefined, undefined), null);
});

test("portal grant round trip keeps the normalized email and rejects tampering", () => {
  const now = 1_700_000_000_000;
  const grant = createPortalGrant(" Donor@Example.com ", SECRET, now, 1000);
  assert.deepEqual(readPortalGrant(grant, SECRET, now + 999), { email: "donor@example.com" });
  assert.equal(readPortalGrant(grant, SECRET, now + 1000), null);
  assert.equal(readPortalGrant(grant, "other-secret", now), null);
  assert.equal(readPortalGrant(`${grant}x`, SECRET, now), null);
  assert.equal(readPortalGrant("pg1.not-json.sig", SECRET, now), null);
  assert.equal(readPortalGrant("", SECRET, now), null);
});

test("create portal session returns 401 when the token is missing or invalid", async () => {
  const calls: string[] = [];
  const base = {
    origin: ORIGIN,
    verifyIdToken: async (token: string) => claimsFor(token),
    readGuestGrant: (token: string) => readPortalGrant(token, SECRET),
    getUserStripeCustomerId: unused<string | null>("getUserStripeCustomerId"),
    findStripeCustomerIdByEmail: async (email: string) => {
      calls.push(email);
      return null;
    },
    stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
    createBillingPortalUrl: unused<string>("createBillingPortalUrl"),
  };

  const missing = await createPortalSessionResponse({
    ...base,
    authorization: null,
    portalGrant: null,
    body: { email: "victim@example.com", verified: true },
  });
  assert.equal(missing.status, 401);
  assert.deepEqual(missing.body, { error: AUTH_REQUIRED });

  const notBearer = await createPortalSessionResponse({
    ...base,
    authorization: "Basic abc",
    portalGrant: createPortalGrant("donor@example.com", SECRET),
    body: {},
  });
  assert.equal(notBearer.status, 401);
  assert.deepEqual(notBearer.body, { error: AUTH_INVALID });

  const badToken = await createPortalSessionResponse({
    ...base,
    authorization: "Bearer not-a-firebase-token",
    portalGrant: null,
    body: {},
  });
  assert.equal(badToken.status, 401);
  assert.deepEqual(badToken.body, { error: AUTH_INVALID });

  const grantAsBearer = await createPortalSessionResponse({
    ...base,
    authorization: `Bearer ${createPortalGrant("donor@example.com", SECRET)}`,
    portalGrant: null,
    body: {},
  });
  assert.equal(grantAsBearer.status, 401);

  const badGrant = await createPortalSessionResponse({
    ...base,
    authorization: null,
    portalGrant: "pg1.bad.grant",
    body: { verified: true },
  });
  assert.equal(badGrant.status, 401);
  assert.deepEqual(badGrant.body, { error: AUTH_INVALID });
  assert.deepEqual(calls, []);
});

test("create portal session returns 403 when the token does not own the requested donor", async () => {
  let lookups = 0;
  const result = await createPortalSessionResponse({
    authorization: "Bearer token-donor",
    portalGrant: null,
    origin: ORIGIN,
    body: { userId: "victim-user", email: "victim@example.com", verified: true },
    verifyIdToken: async (token) => claimsFor(token),
    readGuestGrant: () => {
      throw new Error("guest grant should not be read");
    },
    getUserStripeCustomerId: async () => {
      lookups += 1;
      return "cus_should_not_load";
    },
    findStripeCustomerIdByEmail: async () => {
      lookups += 1;
      return "cus_should_not_load";
    },
    stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
    createBillingPortalUrl: unused<string>("createBillingPortalUrl"),
  });

  assert.equal(result.status, 403);
  assert.deepEqual(result.body, { error: AUTH_FORBIDDEN });
  assert.equal(lookups, 0);
});

test("create portal session returns 403 when a guest grant asks for another donor", async () => {
  const grant = createPortalGrant("donor@example.com", SECRET);
  let lookups = 0;
  const byEmail = await createPortalSessionResponse({
    authorization: null,
    portalGrant: grant,
    origin: ORIGIN,
    body: { email: "victim@example.com", verified: true },
    verifyIdToken: unused<IdTokenClaims>("verifyIdToken"),
    readGuestGrant: (token) => readPortalGrant(token, SECRET),
    getUserStripeCustomerId: unused<string | null>("getUserStripeCustomerId"),
    findStripeCustomerIdByEmail: async () => {
      lookups += 1;
      return "cus_victim";
    },
    stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
    createBillingPortalUrl: unused<string>("createBillingPortalUrl"),
  });
  assert.equal(byEmail.status, 403);

  const byUser = await createPortalSessionResponse({
    authorization: null,
    portalGrant: grant,
    origin: ORIGIN,
    body: { userId: "victim-user", verified: true },
    verifyIdToken: unused<IdTokenClaims>("verifyIdToken"),
    readGuestGrant: (token) => readPortalGrant(token, SECRET),
    getUserStripeCustomerId: unused<string | null>("getUserStripeCustomerId"),
    findStripeCustomerIdByEmail: async () => {
      lookups += 1;
      return "cus_victim";
    },
    stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
    createBillingPortalUrl: unused<string>("createBillingPortalUrl"),
  });
  assert.equal(byUser.status, 403);
  assert.equal(lookups, 0);
});

test("create portal session returns 403 when the stripe customer belongs to another user", async () => {
  let portalCreated = false;
  const result = await createPortalSessionResponse({
    authorization: "Bearer token-donor",
    portalGrant: null,
    origin: ORIGIN,
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    readGuestGrant: () => null,
    getUserStripeCustomerId: async () => null,
    findStripeCustomerIdByEmail: async (email) => {
      assert.equal(email, "donor@example.com");
      return "cus_other";
    },
    stripeCustomerOwnedByOtherUser: async (customerId, uid) => {
      assert.equal(customerId, "cus_other");
      assert.equal(uid, "user-1");
      return true;
    },
    createBillingPortalUrl: async () => {
      portalCreated = true;
      return "https://billing.example/session";
    },
  });

  assert.equal(result.status, 403);
  assert.equal(portalCreated, false);
});

test("create portal session success uses only the firebase token identity", async () => {
  const result = await createPortalSessionResponse({
    authorization: "Bearer token-donor",
    portalGrant: null,
    origin: ORIGIN,
    body: { verified: true },
    verifyIdToken: async (token) => claimsFor(token),
    readGuestGrant: () => {
      throw new Error("guest grant should not be read");
    },
    getUserStripeCustomerId: async (uid) => {
      assert.equal(uid, "user-1");
      return null;
    },
    findStripeCustomerIdByEmail: async (email) => {
      assert.equal(email, "donor@example.com");
      return "cus_donor";
    },
    stripeCustomerOwnedByOtherUser: async (customerId, uid) => {
      assert.equal(customerId, "cus_donor");
      assert.equal(uid, "user-1");
      return false;
    },
    createBillingPortalUrl: async (customerId, returnUrl) => {
      assert.equal(customerId, "cus_donor");
      assert.equal(returnUrl, `${ORIGIN}/profile`);
      return "https://billing.stripe.com/p/session_donor";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://billing.stripe.com/p/session_donor" });
});

test("create portal session success for a guest uses the grant email", async () => {
  const grant = createPortalGrant(" Donor@Example.com ", SECRET);
  let userLookup = false;
  const result = await createPortalSessionResponse({
    authorization: null,
    portalGrant: grant,
    origin: ORIGIN,
    body: { verified: true },
    verifyIdToken: unused<IdTokenClaims>("verifyIdToken"),
    readGuestGrant: (token) => readPortalGrant(token, SECRET),
    getUserStripeCustomerId: async () => {
      userLookup = true;
      return "cus_wrong";
    },
    findStripeCustomerIdByEmail: async (email) => {
      assert.equal(email, "donor@example.com");
      return "cus_guest";
    },
    stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
    createBillingPortalUrl: async (customerId, returnUrl) => {
      assert.equal(customerId, "cus_guest");
      assert.equal(returnUrl, `${ORIGIN}/donate`);
      return "https://billing.stripe.com/p/session_guest";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://billing.stripe.com/p/session_guest" });
  assert.equal(userLookup, false);
});

test("create portal session refuses email matching when the token email is not verified", async () => {
  for (const token of ["token-unverified", "token-missing-verified-flag"]) {
    let emailLookups = 0;
    const result = await createPortalSessionResponse({
      authorization: `Bearer ${token}`,
      portalGrant: null,
      origin: ORIGIN,
      body: {},
      verifyIdToken: async (value) => claimsFor(value),
      readGuestGrant: () => null,
      getUserStripeCustomerId: async () => null,
      findStripeCustomerIdByEmail: async () => {
        emailLookups += 1;
        return "cus_should_not_load";
      },
      stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
      createBillingPortalUrl: unused<string>("createBillingPortalUrl"),
    });
    assert.equal(result.status, 403);
    assert.deepEqual(result.body, { error: AUTH_FORBIDDEN });
    assert.equal(emailLookups, 0);
  }
});

test("create portal session can use the uid customer when the email is not verified", async () => {
  let emailLookups = 0;
  const result = await createPortalSessionResponse({
    authorization: "Bearer token-unverified",
    portalGrant: null,
    origin: ORIGIN,
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    readGuestGrant: () => null,
    getUserStripeCustomerId: async (uid) => {
      assert.equal(uid, "user-3");
      return "cus_on_account";
    },
    findStripeCustomerIdByEmail: async () => {
      emailLookups += 1;
      return "cus_by_email";
    },
    stripeCustomerOwnedByOtherUser: async () => false,
    createBillingPortalUrl: async (customerId) => {
      assert.equal(customerId, "cus_on_account");
      return "https://billing.stripe.com/p/session_uid";
    },
  });
  assert.equal(result.status, 200);
  assert.equal(emailLookups, 0);
});

test("create portal session ignores an untrusted origin", async () => {
  const result = await createPortalSessionResponse({
    authorization: "Bearer token-donor",
    portalGrant: null,
    origin: "https://evil.example",
    body: {},
    siteEnv: { siteUrl: "https://www.usalef.org", vercelHosts: [] },
    verifyIdToken: async (token) => claimsFor(token),
    readGuestGrant: () => null,
    getUserStripeCustomerId: async () => "cus_donor",
    findStripeCustomerIdByEmail: unused<string | null>("findStripeCustomerIdByEmail"),
    stripeCustomerOwnedByOtherUser: async () => false,
    createBillingPortalUrl: async (customerId, returnUrl) => {
      assert.equal(customerId, "cus_donor");
      assert.equal(returnUrl, "https://www.usalef.org/profile");
      return "https://billing.stripe.com/p/session_origin";
    },
  });
  assert.equal(result.status, 200);
});

test("create portal session keeps the not found message when the donor has no customer", async () => {
  const result = await createPortalSessionResponse({
    authorization: "Bearer token-no-email",
    portalGrant: null,
    origin: ORIGIN,
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    readGuestGrant: () => null,
    getUserStripeCustomerId: async (uid) => {
      assert.equal(uid, "user-2");
      return null;
    },
    findStripeCustomerIdByEmail: unused<string | null>("findStripeCustomerIdByEmail"),
    stripeCustomerOwnedByOtherUser: unused<boolean>("stripeCustomerOwnedByOtherUser"),
    createBillingPortalUrl: unused<string>("createBillingPortalUrl"),
  });

  assert.equal(result.status, 404);
  assert.deepEqual(result.body, { error: PORTAL_NOT_FOUND });
});

test("link donations returns 401 when the firebase token is missing or invalid", async () => {
  let lookups = 0;
  const findAnonymousDonations = async () => {
    lookups += 1;
    return [];
  };

  const missing = await linkDonationsResponse({
    authorization: null,
    body: { userId: "victim-user", userEmail: "victim@example.com" },
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations,
  });
  assert.equal(missing.status, 401);
  assert.deepEqual(missing.body, { error: AUTH_REQUIRED });
  assert.equal(missing.plan, null);

  const invalid = await linkDonationsResponse({
    authorization: `Bearer ${createPortalGrant("donor@example.com", SECRET)}`,
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations,
  });
  assert.equal(invalid.status, 401);
  assert.deepEqual(invalid.body, { error: AUTH_INVALID });
  assert.equal(lookups, 0);
});

test("link donations returns 403 and does not search by an unverified email", async () => {
  for (const token of ["token-unverified", "token-missing-verified-flag"]) {
    let lookups = 0;
    const result = await linkDonationsResponse({
      authorization: `Bearer ${token}`,
      body: {},
      verifyIdToken: async (value) => claimsFor(value),
      findAnonymousDonations: async () => {
        lookups += 1;
        return [];
      },
    });
    assert.equal(result.status, 403);
    assert.deepEqual(result.body, { error: AUTH_FORBIDDEN });
    assert.equal(result.plan, null);
    assert.equal(lookups, 0);
  }
});

test("link donations returns 403 when the body asks for another donor", async () => {
  let lookups = 0;
  const mismatchedUser = await linkDonationsResponse({
    authorization: "Bearer token-donor",
    body: { userId: "victim-user", userEmail: "donor@example.com" },
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations: async () => {
      lookups += 1;
      return [];
    },
  });
  assert.equal(mismatchedUser.status, 403);
  assert.deepEqual(mismatchedUser.body, { error: AUTH_FORBIDDEN });

  const mismatchedEmail = await linkDonationsResponse({
    authorization: "Bearer token-donor",
    body: { userEmail: "victim@example.com" },
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations: async () => {
      lookups += 1;
      return [];
    },
  });
  assert.equal(mismatchedEmail.status, 403);

  const noEmail = await linkDonationsResponse({
    authorization: "Bearer token-no-email",
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations: async () => {
      lookups += 1;
      return [];
    },
  });
  assert.equal(noEmail.status, 403);
  assert.equal(lookups, 0);
});

test("link donations success links anonymous gifts for the token email only", async () => {
  const donations: StoredDonation[] = [
    {
      id: "don-1",
      amount: 25,
      date: { toDate: () => new Date("2024-01-02T00:00:00.000Z") },
      donationType: "monthly",
      stripeSessionId: "cs_123",
      stripeCustomerId: "cus_first",
    },
    {
      id: "don-2",
      amount: 10,
      date: { toDate: () => new Date("2024-03-04T00:00:00.000Z") },
      stripeCustomerId: "cus_last",
    },
  ];

  const success = await linkDonationsResponse({
    authorization: "Bearer token-donor",
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations: async (email) => {
      assert.equal(email, "donor@example.com");
      return donations;
    },
  });

  assert.equal(success.status, 200);
  assert.deepEqual(success.body, { linked: 2 });
  assert.ok(success.plan);
  assert.equal(success.plan.userId, "user-1");
  assert.equal(success.plan.totalAmount, 35);
  assert.equal(success.plan.stripeCustomerId, "cus_last");
  assert.equal(success.plan.lastDonationDate.toISOString(), "2024-03-04T00:00:00.000Z");
  assert.equal(success.plan.donations[0].donationType, "monthly");
  assert.equal(success.plan.donations[0].stripePaymentId, "cs_123");
  assert.equal(success.plan.donations[1].donationType, "one-time");
  assert.equal(success.plan.donations[1].stripePaymentId, "don-2");
});

test("link donations success with no matches does not build a write plan", async () => {
  const result = await linkDonationsResponse({
    authorization: "Bearer token-donor",
    body: {},
    verifyIdToken: async (token) => claimsFor(token),
    findAnonymousDonations: async (email) => {
      assert.equal(email, "donor@example.com");
      return [];
    },
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { linked: 0 });
  assert.equal(result.plan, null);
});

test("plan donation link keeps the token uid on every linked gift", () => {
  const plan = planDonationLink("user-from-token", [
    { id: "a", amount: 5, stripeSessionId: "cs_a" },
  ]);
  assert.equal(plan.userId, "user-from-token");
  assert.equal(plan.donations[0].stripePaymentId, "cs_a");
  assert.equal(plan.totalAmount, 5);
});

test("checkout returns 401 when a donor id is sent without a valid firebase token", async () => {
  let created = 0;
  const createSession = async () => {
    created += 1;
    return "https://checkout.example/should-not-run";
  };

  const missing = await createCheckoutResponse({
    authorization: null,
    origin: ORIGIN,
    body: { amount: 25, donationType: "one-time", userId: "victim-user", userEmail: "victim@example.com" },
    verifyIdToken: async (token) => claimsFor(token),
    getUserStripeCustomerId: unused<string | null>("getUserStripeCustomerId"),
    createSession,
  });
  assert.equal(missing.status, 401);
  assert.deepEqual(missing.body, { error: AUTH_REQUIRED });

  const invalid = await createCheckoutResponse({
    authorization: "Bearer not-a-firebase-token",
    origin: ORIGIN,
    body: { amount: 25, donationType: "one-time" },
    verifyIdToken: async (token) => claimsFor(token),
    getUserStripeCustomerId: unused<string | null>("getUserStripeCustomerId"),
    createSession,
  });
  assert.equal(invalid.status, 401);
  assert.deepEqual(invalid.body, { error: AUTH_INVALID });
  assert.equal(created, 0);
});

test("checkout returns 403 when the token does not own the requested donor", async () => {
  let created = 0;
  const result = await createCheckoutResponse({
    authorization: "Bearer token-donor",
    origin: ORIGIN,
    body: { amount: 50, donationType: "monthly", userId: "victim-user", userEmail: "victim@example.com" },
    verifyIdToken: async (token) => claimsFor(token),
    getUserStripeCustomerId: unused<string | null>("getUserStripeCustomerId"),
    createSession: async () => {
      created += 1;
      return "https://checkout.example/nope";
    },
  });

  assert.equal(result.status, 403);
  assert.deepEqual(result.body, { error: AUTH_FORBIDDEN });
  assert.equal(created, 0);
});

test("checkout success attributes the session to the firebase token only", async () => {
  const result = await createCheckoutResponse({
    authorization: "Bearer token-donor",
    origin: ORIGIN,
    body: { amount: 40, donationType: "sponsor", userEmail: "Donor@Example.com" },
    verifyIdToken: async (token) => claimsFor(token),
    getUserStripeCustomerId: async (uid) => {
      assert.equal(uid, "user-1");
      return "cus_donor";
    },
    createSession: async (input) => {
      assert.equal(input.amount, 40);
      assert.equal(input.donationType, "sponsor");
      assert.equal(input.firebaseUserId, "user-1");
      assert.equal(input.email, "donor@example.com");
      assert.equal(input.stripeCustomerId, "cus_donor");
      assert.equal(input.origin, ORIGIN);
      return "https://checkout.stripe.com/c/pay_donor";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://checkout.stripe.com/c/pay_donor" });
});

test("checkout does not attach an unverified token email", async () => {
  const result = await createCheckoutResponse({
    authorization: "Bearer token-unverified",
    origin: "https://evil.example",
    body: { amount: 20, donationType: "one-time" },
    siteEnv: { siteUrl: "https://www.usalef.org", vercelHosts: ["alef-preview.vercel.app"] },
    verifyIdToken: async (token) => claimsFor(token),
    getUserStripeCustomerId: async (uid) => {
      assert.equal(uid, "user-3");
      return null;
    },
    createSession: async (input) => {
      assert.equal(input.email, null);
      assert.equal(input.firebaseUserId, "user-3");
      assert.equal(input.origin, "https://www.usalef.org");
      return "https://checkout.stripe.com/c/pay_unverified";
    },
  });
  assert.equal(result.status, 200);
});

test("checkout success for a guest does not attach a firebase user", async () => {
  let lookups = 0;
  const result = await createCheckoutResponse({
    authorization: null,
    origin: ORIGIN,
    body: { amount: 15, donationType: "one-time" },
    verifyIdToken: unused<IdTokenClaims>("verifyIdToken"),
    getUserStripeCustomerId: async () => {
      lookups += 1;
      return "cus_wrong";
    },
    createSession: async (input) => {
      assert.equal(input.firebaseUserId, null);
      assert.equal(input.email, null);
      assert.equal(input.stripeCustomerId, null);
      assert.equal(input.amount, 15);
      return "https://checkout.stripe.com/c/pay_guest";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://checkout.stripe.com/c/pay_guest" });
  assert.equal(lookups, 0);
});
